import { Link, type LinkProps } from 'react-router-dom'

const LinkWithGoBackEnabled = (props: LinkProps) => (
  <Link
    {...props}
    state={{
      ...props.state,
      canGoBack: true,
    }}
  />
)
export default LinkWithGoBackEnabled
