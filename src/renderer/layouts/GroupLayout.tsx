import { Outlet } from "react-router-dom";
import Creator from "renderer/components/Creator";
import Navbar from "renderer/components/Navbar";

export default function GroupLayout() {

  return (
    <div className="p-10">
      <Navbar/>
      <div className="">
        <Outlet />
      </div>

    </div>
  )
}
