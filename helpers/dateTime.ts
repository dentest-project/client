const DATE_TIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})(?:([Tt ])(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|z|[+-]\d{2}:\d{2})?)?$/

const isExactDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}

// Same values as Ketal: an exact date, an RFC 3339 moment, or a date and a time
// separated by "T" or a space, with or without seconds. Times without offset are UTC.
const parseIsoDateTime = (value?: string | null): Date | null => {
  const match = value?.match(DATE_TIME_PATTERN)

  if (!match) {
    return null
  }

  const [
    ,
    year,
    month,
    day,
    separator,
    hours,
    minutes,
    seconds,
    fraction,
    offset,
  ] = match

  if (!isExactDate(`${year}-${month}-${day}`)) {
    return null
  }

  if (separator === undefined) {
    return new Date(`${year}-${month}-${day}T00:00:00Z`)
  }

  if (offset !== undefined ? seconds === undefined : separator === 't') {
    return null
  }

  if (
    Number(hours) > 23 ||
    Number(minutes) > 59 ||
    Number(seconds ?? '0') > 60
  ) {
    return null
  }

  const milliseconds = Number(`0.${fraction ?? '0'}`) * 1000
  const offsetMinutes =
    offset === undefined || offset.toUpperCase() === 'Z'
      ? 0
      : (offset.startsWith('-') ? -1 : 1) *
        (Number(offset.slice(1, 3)) * 60 + Number(offset.slice(4, 6)))

  return new Date(
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes) - offsetMinutes,
      Number(seconds ?? '0'),
      milliseconds,
    ),
  )
}

const isValidDateTime = (value: string): boolean =>
  parseIsoDateTime(value) !== null

export { isExactDate, isValidDateTime, parseIsoDateTime }
