import { type NavigateOptions, type To, useNavigate } from 'react-router-dom'

const useNavigateWithGoBack = (canGoBack: boolean) => {
  const navigate = useNavigate()

  return (to: To, opts?: NavigateOptions) =>
    navigate(to, {
      ...opts,
      state: {
        ...opts?.state,
        canGoBack: canGoBack,
      },
    })
}
export default useNavigateWithGoBack
