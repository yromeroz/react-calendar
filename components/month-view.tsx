"use client";

import React, { Fragment, useEffect, useRef } from "react";
import MonthViewBox from "./month-view-box";
import { cn } from "@/lib/utils";
import { useDateStore, usePaginateDirectionStore } from "@/lib/store";
import { getWeekDays } from "@/lib/getTime";
import dayjs from "dayjs";
import es from "dayjs/locale/es";
import { motion, AnimatePresence } from "framer-motion";
import CalendarShell from "./calendar-shell";

// On mobile only 5 of the 7 week columns fit at once, so the grid scrolls
// horizontally. These are the column counts shown by default (Mon-Fri) and
// shifted to keep today visible when today is Saturday or Sunday.
const DEFAULT_START_COLUMN = 1;

export default function MonthView() {
  const { userSelectedDate } = useDateStore();
  const { twoDMonthArray } = useDateStore();
  const { direction } = usePaginateDirectionStore();

  const sectionRef = useRef<HTMLElement>(null);
  const monthKey = userSelectedDate.format("YYYY-MM");

  useEffect(() => {
    const timer = setTimeout(() => {
      const scrollArea = sectionRef.current?.closest(
        "[data-calendar-scroll]",
      ) as HTMLElement | null;
      if (!scrollArea) return;

      // Columns run Sunday..Saturday (dayjs startOf("week")).
      // 0 = Sunday, 1 = Monday ... 6 = Saturday.
      const today = dayjs();
      const todayIsInView = today.format("YYYY-MM") === monthKey;
      const todayIndex = today.day();

      let startColumn = DEFAULT_START_COLUMN;
      if (todayIsInView) {
        if (todayIndex === 0) startColumn = 0; // Sunday: show Sun-Thu
        else if (todayIndex === 6) startColumn = 2; // Saturday: show Tue-Sat
      }

      const target = scrollArea.querySelector(
        `[data-month-column="${startColumn}"]`,
      ) as HTMLElement | null;

      scrollArea.scrollLeft = target ? target.offsetLeft : 0;
    }, 50);

    return () => clearTimeout(timer);
  }, [monthKey]);

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={`${userSelectedDate.year.toString()}-${userSelectedDate.month.toString()}`}
        initial={{ opacity: 0, x: direction * 300 }}
        animate={{
          opacity: 1,
          x: 0,
          transition: {
            duration: 0.2,
            type: "spring",
            visualDuration: 0.3,
            bounce: 0.4,
          },
        }}
        exit={{ opacity: 0, x: direction * -300 }}
      >
        <CalendarShell
          fill
          header={
            <div className="grid min-w-[140%] grid-cols-7 gap-px place-items-center bg-white py-1 md:min-w-0">
              {getWeekDays(userSelectedDate).map(({ currentDate }, index) => (
                <div
                  key={index}
                  data-month-column={index}
                  className="flex h-[clamp(0.75rem,5vmin,2.5rem)] w-10 flex-col items-center pt-1"
                >
                  <div className={cn("text-[clamp(0.75rem,2.5vmin,1rem)]")}>
                    {currentDate.locale(es).format("ddd").toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          }
        >
          <section
            ref={sectionRef}
            className="grid h-full min-h-0 min-w-[140%] grid-cols-7 gap-px bg-gray-200 md:min-w-0"
            style={{
              gridTemplateRows: `repeat(${twoDMonthArray.length}, minmax(0, 1fr))`,
            }}
          >
            {twoDMonthArray.map((row, i) => (
              <Fragment key={i}>
                {row.map((day, index) => (
                  <MonthViewBox key={index} day={day} rowIndex={i} />
                ))}
              </Fragment>
            ))}
          </section>
        </CalendarShell>
      </motion.div>
    </AnimatePresence>
  );
}
