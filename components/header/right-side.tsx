"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { 
  useViewStore, 
  // useUserLoggedinStore 
} from "@/lib/store";
import { useAuth } from "@/context/AuthContext";

export default function HeaderRight() {

  const { setView } = useViewStore();
  // const { isUserLoggedin } = useUserLoggedinStore();
  const { isAuthenticated } = useAuth();

  return (
    <>
    <div className="flex shrink-0 items-center space-x-4 pr-4"
    title="Elegir vista del calendario">
      <Select onValueChange={(v) => setView(v)}>
        <SelectTrigger className="h-9 w-[4.5rem] rounded-full border-2 border-gray-300 text-xs hover:border-blue-500 hover:bg-blue-100 focus:outline-none sm:h-10 sm:w-24 sm:text-sm lg:w-28">
          <SelectValue placeholder="Día" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="month">Mes</SelectItem>
          <SelectItem value="week">Semana</SelectItem>
          <SelectItem value="day">Día</SelectItem>
        </SelectContent>
      </Select>

      {isAuthenticated && (
      <Avatar title="Usuario">
        <AvatarImage src="/img/guest.png" />
        <AvatarFallback>CN</AvatarFallback>
      </Avatar>
      )}
    </div>
    </>
  )
}
