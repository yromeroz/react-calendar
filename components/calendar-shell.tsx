"use client";

import React from "react";

type CalendarShellProps = {
  header: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /**
   * Month view fills the shell height with a fixed header.
   * Day/week views keep the header inside the scroll container so it
   * stays horizontally aligned with the grid when the user scrolls.
   */
  fill?: boolean;
};

export default function CalendarShell({
  header,
  children,
  className = "",
  fill = false,
}: CalendarShellProps) {
  return (
    <div
      className={`flex h-[75vh] flex-col overflow-hidden rounded-2xl border-2 bg-white ${className}`}
    >
      {fill ? (
        <div
          data-calendar-scroll
          className="flex min-h-0 flex-1 flex-col overflow-auto"
        >
          <div className="sticky top-0 z-20 shrink-0">{header}</div>
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </div>
      ) : (
        <div data-calendar-scroll className="min-h-0 flex-1 overflow-auto">
          <div className="sticky top-0 z-20">{header}</div>
          {children}
        </div>
      )}
    </div>
  );
}
