'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const CareerPlannerInitializer = () => {
  const pathname = usePathname();

  useEffect(() => {
    // This effect will run on every route change
    // You can add any global initialization logic here
  }, [pathname]);

  return null; // This component doesn't render anything
};

export default CareerPlannerInitializer;