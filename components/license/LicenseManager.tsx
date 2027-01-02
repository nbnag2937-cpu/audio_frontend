"use client";

import { FormEvent, useState } from "react";
import {
  changeLicenseAction,
  createLicensesAction,
  deleteLicenseAction,
  listLicensesAction,
  type LicenseChange,
  type LicenseKey,
  type LicenseList,
} from "@/actions/license.actions";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Button from "../ui/Button copy";
import Input from "../ui/Input copy";

const DAY_MS = 86_400_000;
const TERMS = [
  { days: 7, label: "Dùng thử 7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: 180, label: "180 ngày" },
  { days: 365, label: "1 năm" },
  { days: 0, label: "Vĩnh viễn" },
];

type Dialog =
  | { kind: "create" }
  | { kind: "note" | "extend" | "release" | "delete" | "lock"; key: LicenseKey }
  | null;

function formatDate(value: string | null): string {
  return value
    ? new Date(value).toLocaleString("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "-";
}

function statusOf(k: LicenseKey, now: number): { label: string; tone: string } {
  if (k.locked) return { label: "Đã khóa", tone: "text-red-400" };
  if (k.expiresAt && Date.parse(k.expiresAt) < now)
    return { label: "Hết hạn", tone: "text-red-400" };
  if (k.hasMachine) return { label: "Đang dùng", tone: "text-emerald-400" };
  return {
    label: k.activatedAt ? "Chờ máy mới" : "Chưa dùng",
    tone: "text-zinc-400",
  };
}

function termOf(k: LicenseKey, now: number): string {
  if (!k.activatedAt) return k.days ? `${k.days} ngày từ lúc nhập` : "Vĩnh viễn";
  if (!k.expiresAt) return "Vĩnh viễn";
  const left = Math.ceil((Date.parse(k.expiresAt) - now) / DAY_MS);
  return formatDate(k.expiresAt) + (left > 0 ? ` (còn ${left} ngày)` : "");
}

const CONFIRM = {
  lock: {
    title: "Khóa mã",
    text: "Máy đang dùng mã này sẽ dừng trong khoảng 30 phút, máy mất mạng dùng thêm được tối đa 3 ngày.",
  },
  release: {
    title: "Gỡ máy",
    text: "Khách nhập lại mã này trên máy mới. Hạn dùng giữ nguyên.",
  },
  delete: { title: "Xóa mã", text: "Xóa hẳn mã này? Không lấy lại được." },
};

export default function LicenseManager({ initial }: { initial: LicenseList }) {
  const [list, setList] = useState(initial);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [search, setSearch] = useState("");
  const [count, setCount] = useState("1");
  const [days, setDays] = useState("30");
  const [text, setText] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const now = Date.parse(list.now);
  const query = search.trim().toLowerCase();
  const shown = list.keys.filter((k) =>
    `${k.code} ${k.note}`.toLowerCase().includes(query),
  );
  const active = list.keys.filter(
    (k) => statusOf(k, now).label === "Đang dùng",
  ).length;

  function open(next: Dialog, value = "") {
    setError("");
    setText(value);
    setDialog(next);
  }

  // Chay 1 thao tac, xong thi tai lai danh sach; loi thi giu nguyen hop thoai
  async function run(task: () => Promise<{ error?: string }>, done: string) {
    setBusy(true);
    setError("");
    try {
      const result = await task();
      if (result.error) return setError(result.error);
      const fresh = await listLicensesAction();
      if (fresh.data) setList(fresh.data);
      setDialog(null);
      setMessage(done);
    } catch {
      setError("Không kết nối được, hãy tải lại trang");
    } finally {
      setBusy(false);
    }
  }

  const change = (id: string, c: LicenseChange, done: string) =>
    run(() => changeLicenseAction(id, c), done);

  function create(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      const result = await createLicensesAction({
        count: Number(count),
        days: Number(days),
        note: text,
      });
      if (result.data) setCodes(result.data.codes);
      return result;
    }, `Đã tạo ${count} mã`);
  }

  function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (dialog?.kind === "note")
      void change(dialog.key.id, { action: "note", note: text }, "Đã lưu ghi chú");
    if (dialog?.kind === "extend")
      void change(dialog.key.id, { action: "extend", days: Number(text) }, "Đã gia hạn");
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Đã chép");
    } catch {
      setMessage("Không chép được, hãy bôi đen mã rồi chép tay");
    }
  }

  const ask =
    dialog?.kind === "lock" || dialog?.kind === "release" || dialog?.kind === "delete"
      ? { ...CONFIRM[dialog.kind], kind: dialog.kind, key: dialog.key }
      : null;
  const small = "px-3 py-1 text-xs";

  return (
    <div>
      {!list.ready && (
        <p className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
          Backend chưa có biến LIXI_KY nên phần mềm chưa kiểm tra mã được. Thêm
          biến này trong mục Variables của backend trên Railway.
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="w-64">
          <Input
            type="search"
            aria-label="Tìm mã hoặc ghi chú"
            placeholder="Tìm mã hoặc ghi chú"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-sm text-zinc-400">
          {list.keys.length} mã, {active} đang dùng
        </span>
        <span role="status" className="flex-1 text-sm text-emerald-400">
          {message}
        </span>
        <Button onClick={() => open({ kind: "create" })}>+ Tạo mã</Button>
      </div>

      {codes.length > 0 && (
        <div className="mb-4 rounded-2xl border border-emerald-500/40 bg-[#0f2620] p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-white">Mã vừa tạo</p>
            <div className="flex gap-2">
              <Button className={small} onClick={() => copy(codes.join("\n"))}>
                Chép hết
              </Button>
              <Button className={small} variant="ghost" onClick={() => setCodes([])}>
                Ẩn
              </Button>
            </div>
          </div>
          <pre className="max-h-48 overflow-auto font-mono text-sm text-emerald-300">
            {codes.join("\n")}
          </pre>
        </div>
      )}

      {shown.length === 0 ? (
        <EmptyState
          title={list.keys.length ? "Không tìm thấy mã nào" : "Chưa có mã nào"}
          description={
            list.keys.length
              ? "Thử tìm bằng từ khác."
              : "Bấm Tạo mã để cấp mã đầu tiên cho khách."
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#1e3a32]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#132b24] text-zinc-400">
              <tr>
                {["Mã", "Ghi chú", "Trạng thái", "Hạn dùng", "Mở lần cuối"].map((h) => (
                  <th key={h} className="whitespace-nowrap px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e3a32]">
              {shown.map((k) => {
                const status = statusOf(k, now);
                return (
                  <tr key={k.id} className="text-zinc-200">
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-white">
                      {k.code}
                    </td>
                    <td className="max-w-52 break-words px-4 py-3 text-zinc-400">
                      {k.note || "-"}
                    </td>
                    <td className={`whitespace-nowrap px-4 py-3 ${status.tone}`}>
                      {status.label}
                    </td>
                    <td className="px-4 py-3">{termOf(k, now)}</td>
                    <td className="px-4 py-3 text-zinc-400">{formatDate(k.lastSeenAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button className={small} variant="secondary" onClick={() => copy(k.code)}>
                          Chép
                        </Button>
                        <Button className={small} variant="secondary" onClick={() => open({ kind: "note", key: k }, k.note)}>
                          Ghi chú
                        </Button>
                        <Button className={small} variant="secondary" onClick={() => open({ kind: "extend", key: k }, "30")}>
                          Gia hạn
                        </Button>
                        {k.hasMachine && (
                          <Button className={small} variant="secondary" onClick={() => open({ kind: "release", key: k })}>
                            Gỡ máy
                          </Button>
                        )}
                        {k.locked ? (
                          <Button
                            className={small}
                            variant="secondary"
                            disabled={busy}
                            onClick={() => change(k.id, { action: "unlock" }, "Đã mở khóa")}
                          >
                            Mở khóa
                          </Button>
                        ) : (
                          <Button className={small} variant="danger" onClick={() => open({ kind: "lock", key: k })}>
                            Khóa
                          </Button>
                        )}
                        <Button className={small} variant="danger" onClick={() => open({ kind: "delete", key: k })}>
                          Xóa
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {error && !dialog && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <Modal open={dialog?.kind === "create"} title="Tạo mã khóa" onClose={() => setDialog(null)}>
        <form onSubmit={create} className="space-y-4">
          <label className="block text-sm text-zinc-400">
            Số lượng mã
            <Input type="number" min={1} max={200} required className="mt-1" value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
          <label className="block text-sm text-zinc-400">
            Hạn dùng, tính từ lúc khách nhập mã
            <select
              value={days}
              onChange={(e) => setDays(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#24443a] bg-[#0c1e19] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-400"
            >
              {TERMS.map((t) => (
                <option key={t.days} value={t.days}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-zinc-400">
            Ghi chú (tên khách)
            <Input maxLength={200} className="mt-1" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setDialog(null)}>
              Hủy
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Đang tạo..." : "Tạo mã"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={dialog?.kind === "note" || dialog?.kind === "extend"}
        title={dialog?.kind === "extend" ? "Gia hạn" : "Ghi chú"}
        onClose={() => setDialog(null)}
      >
        <form onSubmit={saveEdit} className="space-y-4">
          <label className="block text-sm text-zinc-400">
            {dialog?.kind === "extend"
              ? "Cộng thêm số ngày (nhập 0 để thành vĩnh viễn)"
              : "Ghi chú (tên khách)"}
            <Input
              key={dialog?.kind}
              type={dialog?.kind === "extend" ? "number" : "text"}
              min={0}
              max={36500}
              maxLength={200}
              required={dialog?.kind === "extend"}
              className="mt-1"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setDialog(null)}>
              Hủy
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Đang lưu..." : "Lưu"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={ask !== null}
        title={ask ? `${ask.title} ${ask.key.code}` : ""}
        description={error || ask?.text || ""}
        loading={busy}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          if (!ask) return;
          if (ask.kind === "delete")
            void run(() => deleteLicenseAction(ask.key.id), "Đã xóa mã");
          else
            void change(ask.key.id, { action: ask.kind }, ask.kind === "lock" ? "Đã khóa mã" : "Đã gỡ máy");
        }}
      />
    </div>
  );
}
