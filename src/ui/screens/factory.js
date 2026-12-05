import { tr } from '../../i18n/tr.js';
import { createProduceButton } from '../components/produceButton.js';
import { createEmptyState } from '../components/emptyState.js';
import { screenHeader } from './index.js';

export function createFactoryScreen({ onProduce }) {
  const t = tr.screens.factory;
  const produce = createProduceButton({ onProduce });

  const nodes = [
    screenHeader(t.title, t.subtitle),
    produce.el,
    createEmptyState({ icon: 'factory', text: t.unitsSoon }),
  ];

  return { nodes, produce };
}
