// Hediye kodlarını doğrulayan AÇIK anahtar (JWK, ECDSA P-256).
// Açık anahtar gizli değildir: yalnızca kodun yönetici tarafından üretildiğini doğrular, kod üretemez.
// Gizli anahtar asla bu depoya konmaz; yalnızca yöneticinin tarayıcısında (admin.html) durur.
// null iken hediye kodları devre dışıdır. Yönetici sayfasında "Anahtar oluştur" ile üretilen
// açık anahtar buraya yapıştırılır.
export const GIFT_PUBLIC_KEY = null;
