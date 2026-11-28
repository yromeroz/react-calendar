import { useDateStore, useEventStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import React from "react";
import { EventRenderer } from "./event-renderer";

export default function MonthViewBox({
  day,
  // rowIndex,
}: {
  day: dayjs.Dayjs | null;
  rowIndex: number;
}) {
  const { openPopover, events } = useEventStore();
  const { userSelectedDate, setDate } = useDateStore();

  if (!day) {
    return <div className="h-full min-h-0 w-full bg-white"></div>;
  }

  // const isFirstDayOfMonth = day.date() === 1;

  const isToday = day.format("DD-MM-YY") === dayjs().format("DD-MM-YY");
  const isOutsideMonth = day.month() !== userSelectedDate.month();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setDate(day);
    // openPopover();
  }; 

  return (
    <div
      className={cn(
        // No max-height and no min-height here: the month grid sizes each row
        // with minmax(0, 1fr), so any cap made the cell shorter than its track
        // and the gray grid background showed through as extra bands.
        "group relative flex h-full min-h-0 flex-col items-start gap-y-1 overflow-hidden bg-white",
        "transition-all hover:bg-gray-50 ",
      )}
      onClick={handleClick}
    >
      <div className="flex flex-col items-start">
        {/* {rowIndex === 0 && (
          <h4 className="text-xs text-gray-500">
            {day.locale(es).format("ddd").toUpperCase()}
          </h4>
        )} */}
        <h4
          className={cn(
            "text-start text-[clamp(0.75rem,2.5vmin,1rem)] pl-2 pt-1",
            isToday &&
              "flex h-8 w-8 justify-items-start justify-start rounded-full bg-blue-600 text-white",
            isOutsideMonth && "text-gray-400",  
          )}
        >
          {/* {isFirstDayOfMonth ? day.locale(es).format("MMM D").toUpperCase() : day.format("D")} */}
          {day.format("D")}
        </h4>
      </div>
      <EventRenderer date={day} view="month" events={events} />
    </div>
  );
}
