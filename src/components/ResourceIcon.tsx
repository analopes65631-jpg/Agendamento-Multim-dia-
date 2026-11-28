import React from 'react';
import {
  Projector,
  Volume2,
  Laptop,
  Tv,
  BookOpen,
  FlaskConical,
  Trees,
  HelpCircle,
  LucideProps,
} from 'lucide-react';
import { ResourceId } from '../types';

interface ResourceIconProps extends LucideProps {
  id: ResourceId | string;
}

export const ResourceIcon: React.FC<ResourceIconProps> = ({ id, ...props }) => {
  switch (id) {
    case 'datashow':
      return <Projector {...props} />;
    case 'caixa_som':
      return <Volume2 {...props} />;
    case 'chromebook':
      return <Laptop {...props} />;
    case 'tv':
      return <Tv {...props} />;
    case 'biblioteca':
      return <BookOpen {...props} />;
    case 'laboratorio':
      return <FlaskConical {...props} />;
    case 'patio':
      return <Trees {...props} />;
    default:
      return <HelpCircle {...props} />;
  }
};
