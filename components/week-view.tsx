"use client";

import { getHours, getWeekDays } from "@/lib/getTime";
import { useDateStore, useEventStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CALENDAR_CONFIG } from "@/lib/constants";
import dayjs from "dayjs";
import es from "dayjs/locale/es";
import React, { useEffect, useState, useRef } from "react";
import { EventRenderer } from "./event-renderer";
import CalendarShell from "./calendar-shell";

export default function WeekView() {
  const [currentTime, setCurrentTime] = useState(dayjs());
  const { events } = useEventStore();
  const { userSelectedDate, setDate } = useDateStore();

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!scrollContainerRef.current) return;
      const scrollArea = scrollContainerRef.current.closest(
        "[data-calendar-scroll]",
      ) as HTMLElement | null;

      if (!scrollArea) return;

      const startHourEl = scrollContainerRef.current.querySelector(
        `[data-hour="${CALENDAR_CONFIG.scrollToHour}"]`,
      ) as HTMLElement | null;

      if (startHourEl) {
        scrollArea.scrollTop = startHourEl.offsetTop;
      } else {
        const hourEl = scrollContainerRef.current.querySelector(
          "[data-hour-row]",
        ) as HTMLElement | null;
        const hourHeight = hourEl
          ? hourEl.getBoundingClientRect().height
          : 96;
        scrollArea.scrollTop = CALENDAR_CONFIG.scrollToHour * hourHeight;
      }
    }, 50);

    const interval = setInterval(() => {
      setCurrentTime(dayjs());
    }, 60000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const allWeekDays = getWeekDays(userSelectedDate).map((day, index) => ({
    ...day,
    weekIndex: index,
  }));

  // Always render all 7 days; horizontal scroll handles narrow viewports.
  // The gutter must be wide enough for the "GMT-04:00" label and its sticky
  // cells must sit flush with the scrollport edge (no left padding), otherwise
  // they drift left while scrolling and cover the first day column.
  const GUTTER_WIDTH = 72; // 4.5rem
  const HOUR_COL_MIN_WIDTH = 72;
  const gridCols = `4.5rem repeat(7, minmax(${HOUR_COL_MIN_WIDTH}px, 1fr))`;
  const contentMinWidth = `${GUTTER_WIDTH + 8 + 7 * HOUR_COL_MIN_WIDTH}px`;

  return (
    <CalendarShell
      header={
        <div
          className="grid items-center border-b border-gray-200 bg-white py-1 pr-2"
          style={{ gridTemplateColumns: gridCols, minWidth: contentMinWidth }}
        >
          <div className="sticky left-0 top-0 z-30 flex h-full w-[4.5rem] items-center justify-center overflow-hidden border-r border-gray-300 bg-white shadow-sm">
            <span className="whitespace-nowrap px-1 text-[11px] leading-none text-gray-600">
              GMT{dayjs().format("Z")}
            </span>
          </div>

          {allWeekDays.map(({ currentDate, today, weekIndex }) => (
            <div
              key={weekIndex}
              className="flex h-full flex-col items-center justify-center"
            >
              <div
                className={cn(
                  "text-[clamp(0.75rem,1.5vmin,0.875rem)]",
                  today && "text-blue-600",
                )}
              >
                {currentDate.locale(es).format("ddd").toUpperCase()}
              </div>
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full text-[clamp(0.75rem,3vmin,1.25rem)]",
                  today && "bg-blue-600 text-white",
                )}
              >
                {currentDate.format("DD")}
              </div>
            </div>
          ))}
        </div>
      }
    >
      <div
        ref={scrollContainerRef}
        className="grid py-2 pr-2"
        style={{ gridTemplateColumns: gridCols, minWidth: contentMinWidth }}
      >
        <div className="sticky left-0 z-10 w-[4.5rem] border-r border-gray-300 bg-white">
          {getHours.map((hour, index) => (
            <div
              key={index}
              data-hour={hour.format("H")}
              data-hour-row
              className="relative h-12 md:h-24"
            >
              <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-xs text-gray-600">
                {hour.format("h:mm")}
                {"\u00A0"}
                {hour.format("A")}
              </div>
            </div>
          ))}
        </div>

        {allWeekDays.map(({ isCurrentDay, today, weekIndex }) => {
          const dayDate = userSelectedDate
            .startOf("week")
            .add(weekIndex, "day");

          return (
            <div
              key={weekIndex}
              className="relative border-r border-gray-300"
            >
              {getHours.map((hour, i) => (
                <div
                  key={i}
                  data-hour-row
                  className="relative flex h-12 cursor-pointer flex-col items-start gap-y-1 border-b border-gray-300 hover:bg-gray-100 md:h-24"
                  onClick={() => {
                    setDate(dayDate.hour(hour.hour()));
                  }}
                >
                  <div className="min-h-12 w-full md:min-h-24">
                    <EventRenderer
                      events={events}
                      date={dayDate.hour(hour.hour())}
                      view="week"
                    />
                  </div>
                </div>
              ))}

              {isCurrentDay(dayDate) && today && (
                <div
                  className={cn("absolute h-0.5 w-full bg-red-500")}
                  style={{
                    top: `${((currentTime.hour() + currentTime.minute() / 60) / 24) * 100}%`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </CalendarShell>
  );
}
