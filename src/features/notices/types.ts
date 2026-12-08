export type NoticeKind =
  "contract_notice" | "contract_notice_overdue" | "order_waiting_finance";

export type Notice = {
  kind: NoticeKind;
  title: string;
  detail: string;
  referenceDate: string;
};

export type NoticesReading = {
  notices: Notice[];
  rejected: number;
  isSample: boolean;
  fetchedAt: Date;
};

export type NoticesSource = (signal?: AbortSignal) => Promise<NoticesReading>;

export type NoticesState =
  | { status: "loading" }
  | { status: "offline" }
  | { status: "error" }
  | ({ status: "success" } & NoticesReading);
