type DateTimeParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

export class InvalidIanaTimezoneError extends Error {
  constructor() {
    super("Enter a valid IANA timezone, such as Asia/Kolkata.");
    this.name = "InvalidIanaTimezoneError";
  }
}

export function normalizeIanaTimezone(timezone: string): string {
  const trimmedTimezone = timezone.trim();
  if (!trimmedTimezone) {
    throw new InvalidIanaTimezoneError();
  }

  try {
    new Intl.DateTimeFormat("en-US", {
      timeZone: trimmedTimezone,
    });
    return trimmedTimezone;
  } catch (error) {
    if (error instanceof RangeError) {
      throw new InvalidIanaTimezoneError();
    }
    throw error;
  }
}

function getDateTimeParts(date: Date, timeZone: string): DateTimeParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

function sameDateTime(left: DateTimeParts, right: DateTimeParts): boolean {
  return (
    left.year === right.year &&
    left.month === right.month &&
    left.day === right.day &&
    left.hour === right.hour &&
    left.minute === right.minute
  );
}

export function formatDateTimeForInput(
  value: string,
  timeZone: string,
): string {
  const parts = getDateTimeParts(
    new Date(value),
    normalizeIanaTimezone(timeZone),
  );
  return `${parts.year.toString().padStart(4, "0")}-${parts.month
    .toString()
    .padStart(2, "0")}-${parts.day.toString().padStart(2, "0")}T${parts.hour
    .toString()
    .padStart(2, "0")}:${parts.minute.toString().padStart(2, "0")}`;
}

export function dateTimeInputToIso(
  value: string,
  timeZone: string,
): string {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    throw new Error("Enter a valid date and time.");
  }

  const desired: DateTimeParts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  };
  const wallTime = Date.UTC(
    desired.year,
    desired.month - 1,
    desired.day,
    desired.hour,
    desired.minute,
  );

  if (
    !sameDateTime(
      {
        year: new Date(wallTime).getUTCFullYear(),
        month: new Date(wallTime).getUTCMonth() + 1,
        day: new Date(wallTime).getUTCDate(),
        hour: new Date(wallTime).getUTCHours(),
        minute: new Date(wallTime).getUTCMinutes(),
      },
      desired,
    )
  ) {
    throw new Error("Enter a valid calendar date and time.");
  }

  let candidate = wallTime;
  const normalizedTimezone = normalizeIanaTimezone(timeZone);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const represented = getDateTimeParts(
      new Date(candidate),
      normalizedTimezone,
    );
    if (sameDateTime(represented, desired)) {
      return new Date(candidate).toISOString();
    }

    const representedAsUtc = Date.UTC(
      represented.year,
      represented.month - 1,
      represented.day,
      represented.hour,
      represented.minute,
    );
    candidate += wallTime - representedAsUtc;
  }

  throw new Error(
    "This local time does not exist in the selected timezone, possibly due to a daylight-saving change.",
  );
}

export function formatEventDate(value: string, timeZone: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: normalizeIanaTimezone(timeZone),
  }).format(new Date(value));
}
