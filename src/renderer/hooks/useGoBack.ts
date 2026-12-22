import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const useGoBack = (fallback: string) => {
 const navigate = useNavigate();
 const location = useLocation();
 const canGoBack = !!location.state?.canGoBack;

  return useCallback(() => {
    if (canGoBack) {
      navigate(-1);
    } else {
      navigate(fallback, { replace: true });
    }
  }, [location, fallback]);
}

export default useGoBack;
