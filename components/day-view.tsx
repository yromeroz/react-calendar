"use client";

import { useDateStore, useEventStore, useFiltersStore } from "@/lib/store";
import { cn, adjustColor, getContrastColor } from "@/lib/utils";
import { CALENDAR_CONFIG } from "@/lib/constants";
import dayjs from "dayjs";
import es from "dayjs/locale/es";
import React, { useEffect, useState, useRef } from "react";
import CalendarShell from "./calendar-shell";

const HOUR_COL_MIN_WIDTH = 56;
const GUTTER_WIDTH = 72; // 4.5rem

export default function DayView() {
  const { openPopover, events, openEventSummary } = useEventStore();
  const { userSelectedDate, setDate } = useDateStore();
  const { rooms } = useFiltersStore();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const gridRef = scrollContainerRef;

  const visibleCount = CALENDAR_CONFIG.visibleCount;
  const startIndex = CALENDAR_CONFIG.startIndex;
  const hoursOffset = CALENDAR_CONFIG.scrollToHour;
  const hourHeight = CALENDAR_CONFIG.hourHeight;

  const [colWidth, setColWidth] = useState<number>(0);
  const [hoursStartX, setHoursStartX] = useState<number>(0);

  const gridTemplateColumns = `4.5rem repeat(${visibleCount}, minmax(${HOUR_COL_MIN_WIDTH}px, 1fr))`;
  // Keep header and body exactly the same width. The gutter cell is sticky at
  // left-0, so the grids must not have left padding or the sticky cell would
  // drift and cover the first hour column.
  const contentMinWidth = `${GUTTER_WIDTH + 16 + visibleCount * HOUR_COL_MIN_WIDTH}px`;

  const visibleTimeSlots = React.useMemo(() => {
    const startOfVisible = userSelectedDate
      .startOf("day")
      .add(startIndex, "hour");
    return Array.from({ length: visibleCount }, (_, i) =>
      startOfVisible.add(i, "hour"),
    );
  }, [userSelectedDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const scrollArea = scrollContainerRef.current?.closest(
        "[data-calendar-scroll]",
      ) as HTMLElement | null;
      if (scrollArea) {
        scrollArea.scrollTop = hoursOffset * hourHeight;
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [hoursOffset, hourHeight]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    function measureCols() {
      const gridElement = gridRef.current;
      if (!gridElement) return;

      const roomsCol = gridElement.querySelector(
        ".rooms-column",
      ) as HTMLElement | null;
      if (!roomsCol) return;

      const hourCols = Array.from(
        gridElement.querySelectorAll(":scope > .hour-column"),
      ) as HTMLElement[];
      if (hourCols.length === 0) return;

      const firstHourRect = hourCols[0].getBoundingClientRect();
      const gridRect = gridElement.getBoundingClientRect();

      setColWidth(firstHourRect.width);
      setHoursStartX(firstHourRect.left - gridRect.left);
    }

    measureCols();

    const ro = new ResizeObserver(() => measureCols());
    ro.observe(grid);
    window.addEventListener("resize", measureCols);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureCols);
    };
  }, [visibleCount, rooms.length, visibleTimeSlots]);

  const dayEvents = React.useMemo(
    () =>
      events.filter(
        (ev) =>
          ev.date.format("DD-MM-YY") === userSelectedDate.format("DD-MM-YY"),
      ),
    [events, userSelectedDate],
  );

  const isToday =
    userSelectedDate.format("DD-MM-YY") === dayjs().format("DD-MM-YY");

  return (
    <CalendarShell
      header={
        <div
          className="grid items-center border-b border-gray-200 bg-white py-1 pr-4"
          style={{ gridTemplateColumns, minWidth: contentMinWidth }}
        >
          <div className="sticky left-0 top-0 z-30 flex w-[4.5rem] flex-col items-center overflow-hidden border-r border-gray-300 bg-white">
            <div
              className={cn(
                "text-xs leading-4",
                isToday && "text-blue-600",
              )}
            >
              {userSelectedDate.locale(es).format("ddd").toUpperCase()}
            </div>
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-lg",
                isToday && "bg-blue-600 text-white",
              )}
            >
              {userSelectedDate.format("DD")}
            </div>
          </div>

          {visibleTimeSlots.map((hour, idx) => (
            <div
              key={idx}
              className="whitespace-nowrap px-1 text-center text-sm text-gray-600"
            >
              {hour.format("h A")}
            </div>
          ))}
        </div>
      }
    >
      <div
        ref={scrollContainerRef}
        className="relative grid items-start py-4 pr-4"
        style={{ gridTemplateColumns, minWidth: contentMinWidth }}
      >
        <div className="rooms-column sticky left-0 z-10 w-[4.5rem] border-r border-gray-300 bg-white">
          {rooms.map((room, index) => (
            <div key={index} className="relative h-10">
              <div className="absolute left-0 right-2 top-4 truncate text-right text-sm text-gray-600">
                {room.shortname.toUpperCase()}
              </div>
            </div>
          ))}
        </div>

        {visibleTimeSlots.map((hour, index) => (
          <div
            key={index}
            className="hour-column items-center border-r border-gray-300"
          >
            {rooms.map((room, idx) => (
              <div
                key={idx}
                id={room.id.toString()}
                className="relative h-10 cursor-pointer border-b border-gray-300"
                onClick={() => {
                  setDate(userSelectedDate.hour(hour.hour()));
                  // openPopover();
                }}
              />
            ))}
          </div>
        ))}

        <div className="pointer-events-none absolute inset-0">
          {dayEvents.map((event) => {
            const start = event.date;
            const end = event.endTime;

            const msPerHour = 1000 * 60 * 60;
            const startOffsetHours =
              (start.valueOf() - visibleTimeSlots[0].valueOf()) / msPerHour;
            const durationHours = Math.max(
              (end.valueOf() - start.valueOf()) / msPerHour,
              0.25,
            );

            if (
              startOffsetHours + durationHours <= 0 ||
              startOffsetHours >= visibleCount ||
              colWidth === 0
            )
              return null;

            const visibleStartOffset = Math.max(startOffsetHours, 0);
            const visibleDuration =
              startOffsetHours < 0
                ? Math.min(
                    durationHours + startOffsetHours,
                    visibleCount - visibleStartOffset,
                  )
                : Math.min(durationHours, visibleCount - visibleStartOffset);

            const leftPx = hoursStartX + visibleStartOffset * colWidth;
            const widthPx = Math.max(visibleDuration * colWidth - 6, 28);

            const eventRoomIndices = rooms
              .map((r, idx) =>
                event.rooms && event.rooms.includes(r.id) ? idx : -1,
              )
              .filter((idx) => idx !== -1);

            if (eventRoomIndices.length === 0) return null;

            const grid = gridRef.current;
            const roomsCol = grid?.querySelector(
              ".rooms-column",
            ) as HTMLElement | null;

            const eventColor = event.color !== "" ? event.color : "#98b8ff";
            const darker = eventColor;
            const eventTextColor = getContrastColor(darker);

            return (
              <React.Fragment key={event.id}>
                {eventRoomIndices.map((roomIndex) => {
                  const roomCell = roomsCol?.children?.[roomIndex] as
                    | HTMLElement
                    | null;
                  const topPx = roomCell
                    ? roomCell.offsetTop
                    : roomIndex * hourHeight;

                  return (
                    <div
                      key={`${event.id}-${roomIndex}`}
                      className="pointer-events-auto absolute cursor-pointer overflow-hidden rounded p-1 text-xs"
                      style={{
                        left: `${leftPx}px`,
                        top: `${topPx}px`,
                        width: `${widthPx}px`,
                        height: `${hourHeight - 32}px`,
                        background: darker,
                        color: eventTextColor,
                        border: `2px solid ${eventColor}`,
                        boxSizing: "border-box",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        openEventSummary(event);
                      }}
                    >
                      <div className="truncate">{event.name || "-"}</div>
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </CalendarShell>
  );
}