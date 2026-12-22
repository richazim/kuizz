import { Navigate , NavigateProps } from 'react-router-dom'

const NavigateWithGoBackEnabled = (props: NavigateProps) => (
 <Navigate
  {...props}
  state={{
   ...props.state,
   canGoBack: true,
  }}
 />
)
export default NavigateWithGoBackEnabled;
