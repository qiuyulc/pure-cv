import { useId, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

export function Field({ label, value, onChange, placeholder, className = "" }: FieldProps) {
  return (
    <label className={"field " + className}>
      <span className="field-label">{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

export function MonthField({ label, value, onChange, placeholder, allowCurrent = false }: FieldProps & { allowCurrent?: boolean }) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [yearView, setYearView] = useState(false);
  const id = useId();
  const month = /^(\d{4})\.(0[1-9]|1[0-2])$/.exec(value);
  const currentYear = new Date().getFullYear();
  const yearPage = Math.floor(year / 12) * 12;

  return (
    <Popover.Root open={open} onOpenChange={(next) => {
      if (next) {
        setYear(month ? Number(month[1]) : currentYear);
        setYearView(false);
      }
      setOpen(next);
    }}>
      <div className="field month-field">
        <label className="field-label" htmlFor={id}>{label}</label>
        <div className="month-input-row">
          <input id={id} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
          <Popover.Trigger asChild>
            <button type="button" className="month-picker-toggle" title="选择月份" aria-label={`${label}：选择月份`}><CalendarDays size={16} /></button>
          </Popover.Trigger>
        </div>
      </div>
      <Popover.Portal>
        <Popover.Content className="month-picker-popover" side="bottom" align="end" sideOffset={6} collisionPadding={12}>
          <div className="month-picker-year">
            <button type="button" title={yearView ? "上一组年份" : "上一年"} aria-label={yearView ? "上一组年份" : "上一年"}
              onClick={() => setYear((current) => current - (yearView ? 12 : 1))}><ChevronLeft size={16} /></button>
            <button type="button" className="month-picker-year-label" aria-label={yearView ? "返回月份选择" : "选择年份"}
              onClick={() => setYearView((current) => !current)}>{yearView ? `${yearPage} - ${yearPage + 11}` : `${year} 年`}</button>
            <button type="button" title={yearView ? "下一组年份" : "下一年"} aria-label={yearView ? "下一组年份" : "下一年"}
              onClick={() => setYear((current) => current + (yearView ? 12 : 1))}><ChevronRight size={16} /></button>
          </div>
          <div className="month-picker-grid" role="group" aria-label={yearView ? "选择年份" : "选择月份"}>
            {yearView ? Array.from({ length: 12 }, (_, index) => yearPage + index).map((option) => (
              <button type="button" key={option} aria-pressed={option === year}
                onClick={() => { setYear(option); setYearView(false); }}>{option}</button>
            )) : Array.from({ length: 12 }, (_, index) => {
              const selectedMonth = String(index + 1).padStart(2, "0");
              return <button type="button" key={selectedMonth} aria-pressed={month?.[1] === String(year) && month?.[2] === selectedMonth}
                onClick={() => { onChange(`${year}.${selectedMonth}`); setOpen(false); }}>{index + 1} 月</button>;
            })}
          </div>
          {allowCurrent && <button type="button" className="month-picker-current" onClick={() => { onChange("至今"); setOpen(false); }}>至今</button>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
