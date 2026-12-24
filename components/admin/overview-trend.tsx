import { formatAdminDate } from "@/lib/admin/format"
import { type LeadTrend, TREND_DAYS, TREND_RECENT_DAYS, trendChange } from "@/lib/admin/lead-trend"

import { OverviewLeadChart } from "./overview-lead-chart"
import { OverviewEmpty, OverviewTile } from "./overview-tile"

/** Ô "Lead 30 ngày": tổng 7 ngày gần nhất, so với 7 ngày trước đó, và mỗi ngày một cột. */
export function OverviewTrend({ trend }: { trend: LeadTrend }) {
  const { days, total, recent, today } = trend
  const first = days[0].date
  const last = days[days.length - 1].date
  return (
    <OverviewTile label={`Lead ${TREND_DAYS} ngày qua`} className="flex-1">
      <div className="flex flex-wrap items-end justify-between gap-x-4">
        <h2 className="text-ad-m">
          <span className="block text-[44px] leading-none font-black tracking-tight text-ad-t">{recent}</span> Lead {TREND_RECENT_DAYS} ngày qua
        </h2>
        {total ? <p className="font-medium">{trendChange(trend)}</p> : null}
      </div>
      {total ? (
        <>
          <OverviewLeadChart days={days} />
          <p className="mt-2.5 flex justify-between gap-4 text-sm text-ad-m">
            <span>Từ {formatAdminDate(first, last)}</span>
            <span>
              <strong className="text-ad-t">{today}</strong> Lead hôm nay, {formatAdminDate(last, last)}
            </span>
          </p>
          {/* Bảng cho trình đọc màn hình: cùng số liệu với các cột. */}
          <div className="sr-only">
            <table>
              <caption>Số Lead nhận mỗi ngày, {TREND_DAYS} ngày qua</caption>
              <thead>
                <tr>
                  <th scope="col">Ngày</th>
                  <th scope="col">Số Lead</th>
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day.date}>
                    <th scope="row">{day.label}</th>
                    <td>{day.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <OverviewEmpty>Chưa có Lead nào trong {TREND_DAYS} ngày qua. Có Lead thì biểu đồ theo ngày hiện ở đây.</OverviewEmpty>
      )}
    </OverviewTile>
  )
}
