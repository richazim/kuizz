import { RiArrowGoBackFill } from "react-icons/ri";
import useGoBack from "renderer/hooks/useGoBack";


export default function Navbar() {
  const goBack = useGoBack("/");

  return (
    <nav
      className="bg-gray-800 p-4"
      style={{
        position: "relative",
      }}
    >
      <RiArrowGoBackFill color="white" size={22}
        onClick={goBack}  
      />
    </nav>
  )
}
