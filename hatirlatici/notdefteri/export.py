"""Notları Excel (.xlsx) dosyasına aktarma - ek kütüphane gerektirmez.

.xlsx aslında içinde XML dosyaları olan bir zip'tir; burada en sade hali elle yazılır.
"""

import zipfile
from datetime import datetime
from xml.sax.saxutils import escape

from . import core

COLUMNS = [  # (başlık, genişlik)
    ("Başlık", 34), ("Not", 60), ("Önem", 10), ("Durum", 13), ("Sonraki hatırlatma", 19),
    ("Tekrar", 24), ("Oluşturulma", 17), ("Son değişiklik", 17),
]


def _col(i):
    s = ""
    i += 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def _excel_date(dt):
    minutes = round((dt - datetime(1899, 12, 30)).total_seconds() / 60.0)  # dakikaya yuvarla
    return minutes / 1440.0


def _clean(text):
    # XML'de geçersiz kontrol karakterlerini at
    return "".join(ch for ch in (text or "") if ch in "\t\n\r" or ord(ch) >= 32)


def note_rows(notes):
    rows = []
    for n in core.sort_notes(notes):
        if n.get("done"):
            status = "Tamamlandı"
        elif n.get("next_at"):
            status = "Bekliyor"
        else:
            status = "Aktif"
        rows.append([
            n.get("title") or "",
            n.get("body") or "",
            core.PRIORITY_NAME.get(n.get("priority"), "Normal"),
            status,
            core.from_iso(n.get("next_at")),
            core.describe_repeat(n.get("repeat")) or "",
            core.from_iso(n.get("created")),
            core.from_iso(n.get("updated")),
        ])
    return rows


def write_xlsx(path, notes, sheet_name="Notlarım"):
    rows = note_rows(notes)
    xml_rows = []
    head = "".join('<c r="%s1" t="inlineStr" s="1"><is><t>%s</t></is></c>' % (_col(i), escape(h))
                   for i, (h, _) in enumerate(COLUMNS))
    xml_rows.append('<row r="1">%s</row>' % head)
    for r, values in enumerate(rows, start=2):
        cells = []
        for c, v in enumerate(values):
            ref = "%s%d" % (_col(c), r)
            if isinstance(v, datetime):
                cells.append('<c r="%s" s="2"><v>%.10f</v></c>' % (ref, _excel_date(v)))
            elif v:
                cells.append('<c r="%s" t="inlineStr" s="3"><is><t xml:space="preserve">%s</t></is></c>'
                             % (ref, escape(_clean(str(v)))))
        xml_rows.append('<row r="%d">%s</row>' % (r, "".join(cells)))
    last = "%s%d" % (_col(len(COLUMNS) - 1), max(1, len(rows) + 1))
    cols = "".join('<col min="%d" max="%d" width="%d" customWidth="1"/>' % (i + 1, i + 1, w)
                   for i, (_, w) in enumerate(COLUMNS))
    sheet = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'  # yazdırınca tek sayfa genişliğine sığsın
        '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" '
        'state="frozen"/></sheetView></sheetViews>'
        '<cols>%s</cols><sheetData>%s</sheetData><autoFilter ref="A1:%s"/>'
        '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'
        '<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/></worksheet>'
    ) % (cols, "".join(xml_rows), last)
    styles = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<numFmts count="1"><numFmt numFmtId="164" formatCode="dd.mm.yyyy hh:mm"/></numFmts>'
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font>'
        '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'
        '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
        '<fill><patternFill patternType="solid"><fgColor rgb="FF3B5BDB"/></patternFill></fill></fills>'
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        '<cellXfs count="4">'
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
        '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" '
        'applyAlignment="1"><alignment vertical="top"/></xf>'
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1">'
        '<alignment vertical="top" wrapText="1"/></xf>'
        '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
        '</styleSheet>'
    )
    workbook = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        '<sheets><sheet name="%s" sheetId="1" r:id="rId1"/></sheets>'
        '<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'
        "'%s'!$A$1:$%s$%d</definedName></definedNames></workbook>"
    ) % (escape(sheet_name), escape(sheet_name), _col(len(COLUMNS) - 1), max(1, len(rows) + 1))
    files = {
        "[Content_Types].xml":
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/xl/workbook.xml" '
            'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            '<Override PartName="/xl/worksheets/sheet1.xml" '
            'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            '<Override PartName="/xl/styles.xml" '
            'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            '</Types>',
        "_rels/.rels":
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" '
            'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" '
            'Target="xl/workbook.xml"/></Relationships>',
        "xl/_rels/workbook.xml.rels":
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" '
            'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" '
            'Target="worksheets/sheet1.xml"/>'
            '<Relationship Id="rId2" '
            'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" '
            'Target="styles.xml"/></Relationships>',
        "xl/workbook.xml": workbook,
        "xl/styles.xml": styles,
        "xl/worksheets/sheet1.xml": sheet,
    }
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for name, content in files.items():
            z.writestr(name, content.encode("utf-8"))
    return len(rows)
