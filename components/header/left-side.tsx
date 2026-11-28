"use client";

import React from "react";
import { Menu } from "lucide-react";
import { Button } from "../ui/button";
// import Image from "next/image";
import { 
  MdCalendarMonth,
  // MdCalendarToday, 
  MdKeyboardArrowLeft, 
  MdKeyboardArrowRight } from "react-icons/md";
import { 
  useDateStore, 
  useToggleSideBarStore, 
  useViewStore, 
  usePaginateDirectionStore } from "@/lib/store";
import { capitalizeFirstLetter } from "@/lib/utils";
import dayjs from "dayjs";
import duration from 'dayjs/plugin/duration';
import es from "dayjs/locale/es";
import FloatingMenu from "./FloatingMenu";

dayjs.extend(duration);

export default function HeaderLeft() {
  // const todaysDate = dayjs();
  const { userSelectedDate, setDate, setMonth, selectedMonthIndex, setSidebarMonth, setSidebarDate } =
    useDateStore();

  const { setSideBarOpen } = useToggleSideBarStore();

  const { selectedView } = useViewStore();

  const {direction, setDirection} = usePaginateDirectionStore();

  // const handleTodayClick = () => {
  //   switch (selectedView) {
  //     case "month":
  //       setMonth(dayjs().month());
  //       break;
  //     case "week":
  //       setDate(todaysDate);
  //       break;
  //     case "day":
  //       setDate(todaysDate);
  //       setMonth(dayjs().month());
  //       break;
  //     default:
  //       break;
  //   }
  // };

  const handlePrevClick = () => {
    switch (selectedView) {
      case "month":
        if (direction > -1) { setDirection(-1); }
        // Move one month back relative to the current selected date (handles year rollover)
        // const newMonthPrev = userSelectedDate.subtract(1, "month").date(1);
        const newMonthPrev = userSelectedDate.subtract(dayjs.duration(1, "month"));
        setDate(newMonthPrev);
        setMonth(newMonthPrev.month());
        setSidebarMonth(newMonthPrev.month());
        setSidebarDate(newMonthPrev);
        break;
      case "week":
        // const prevWeekDay = userSelectedDate.subtract(1, "week");
        const prevWeekDay = userSelectedDate.subtract(dayjs.duration(1, "week"));        
        if (prevWeekDay.month() < selectedMonthIndex) {
          setMonth(prevWeekDay.month());
          setDate(prevWeekDay);
          setSidebarMonth(prevWeekDay.month());
          setSidebarDate(prevWeekDay);
        } else {
          setDate(prevWeekDay);
          setSidebarDate(prevWeekDay);
        }  
        break;
      case "day":
        // const prevDay = userSelectedDate.subtract(1, "day");
        const prevDay = userSelectedDate.subtract(dayjs.duration(1, "day"));
        if (prevDay.month() < selectedMonthIndex) {
          setMonth(prevDay.month());
          setDate(prevDay);
          setSidebarMonth(prevDay.month());
          setSidebarDate(prevDay);
        } else {
          setDate(prevDay);
          setSidebarDate(prevDay);
        }        
        break;
      default:
        break;
    }
  };

  const handleNextClick = () => {
    switch (selectedView) {
      case "month":
        if (direction < 1) { setDirection(1); }
        // Move one month forward relative to the current selected date (handles year rollover)
        const newMonthNext = userSelectedDate.add(1, "month").date(1);
        setDate(newMonthNext);
        setMonth(newMonthNext.month());
        setSidebarMonth(newMonthNext.month());
        setSidebarDate(newMonthNext);
        break;
      case "week":
        const nextWeekDay = userSelectedDate.add(1, "week");        
        if (nextWeekDay.month() > selectedMonthIndex) {
          setMonth(nextWeekDay.month());
          setDate(nextWeekDay);
          setSidebarMonth(nextWeekDay.month());
          setSidebarDate(nextWeekDay);
        } else {
          setDate(nextWeekDay);
          setSidebarDate(nextWeekDay);
        }        
        break;        
      case "day":
        const nextDay = userSelectedDate.add(1, "day");        
        if (nextDay.month() > selectedMonthIndex) {        
          setMonth(selectedMonthIndex + 1);
          setDate(nextDay);
          setSidebarMonth(selectedMonthIndex + 1);
          setSidebarDate(nextDay);
        } else {
          setDate(nextDay);
          setSidebarDate(nextDay);
        }
        break;
      default:
        break;
    }
  };

  return (
    <div className="flex min-w-0 items-center gap-3">
      {/* Sidebar Toggle and Calendar Icon */}
      <div className="hidden items-center lg:flex">
        <Button
          title="Barra lateral"
          variant="ghost"
          className="rounded-full px-2 py-5 shadow border-1 bg-gray-300"
          onClick={() => setSideBarOpen()}
        >
          <Menu className="size-6" />
        </Button>
        {/* <Image
          src={`/img/calendar_${todaysDate.date().toString()}_2x.png`}
          width={40}
          height={40}
          alt="icon"
        /> */}
        <MdCalendarMonth size={32} className="text-gray-400 ml-3 hover:text-gray-500" />
        <h1 className="text-[clamp(0.75rem,4vmin,1.25rem)] font-semibold px-1"> Calendario </h1>
        <div className="box-sizing-content border-0 ml-12 text-xs "/>
      </div>

      <FloatingMenu />
      
      {/* Today Button */}
      {/* <Button variant="outline" onClick={handleTodayClick}>
        Hoy
      </Button> */}

      {/* Navigation Controls */}
      <div className="flex items-center gap-3">
        <MdKeyboardArrowLeft
          title="Anterior"
          className="size-6 cursor-pointer font-bold hover:text-blue-600"
          onClick={handlePrevClick}
        />
        <MdKeyboardArrowRight
          title="Siguiente"
          className="size-6 cursor-pointer font-bold hover:text-blue-600"
          onClick={handleNextClick}
        />
      </div>

      {/* Current Month and Year Display */}
      <h1 className="min-w-0 truncate text-base font-semibold sm:text-lg lg:text-xl">
        {capitalizeFirstLetter(
          dayjs(new Date(userSelectedDate.year(), selectedMonthIndex))
                .locale(es)
                .format("MMMM YYYY")
        )}
      </h1>
    </div>
  );
}
