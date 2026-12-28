import React from 'react';
import AiDashboardV2 from './ai-v2/AiDashboardV2';

// Glassy Dashboard v58 remains safely preserved in the repository (src/App.tsx, src/views/*, src/components/*)
// and is currently hidden from display so AI Dashboard v2 renders directly.
export const RootSwitcher: React.FC = () => {
  return <AiDashboardV2 />;
};

export default RootSwitcher;
