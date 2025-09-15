import React from 'react';
import { useParams } from 'react-router-dom';
import UserNavigation from '@/components/UserNavigation';

const Navigate: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  
  return <UserNavigation token={token} />;
};

export default Navigate;