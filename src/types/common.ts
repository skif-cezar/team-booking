export type IsoDate = `${number}-${number}-${number}`; // 'YYYY-MM-DD'

export interface DateRange {
  checkIn: IsoDate; // дата заезда (включительно)
  checkOut: IsoDate; // дата выезда (в день выезда следующий гость уже может заехать)
}

export interface Page {
  element: HTMLElement;
  destroy?: () => void;
}
