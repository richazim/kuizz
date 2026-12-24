import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "renderer/components/Navbar";
import { useGroupsData } from "renderer/store/zustand/useGroupsData";

export default function GroupLayout() {
  const init = useGroupsData(state => state.init)
  // Charge en mémoire, les groupes depuis la base a la racine de l'application
  useEffect(() => {
    init()
  }, [init])
  return (
    <div className="p-10">
      <Navbar/>
      <div className="">
        <Outlet />
      </div>

    </div>
  )
}
