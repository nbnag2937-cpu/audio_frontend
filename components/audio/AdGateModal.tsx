"use client";

interface AdGateModalProps {
  shopeeUrl: string;
  imageUrl?: string;
  onUnlock: () => void;
  onClose: () => void;
}

function AdGateModal({
  shopeeUrl,
  imageUrl,
  onUnlock,
  onClose,
}: AdGateModalProps) {
  const linkProps = {
    href: shopeeUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    // Bam link nao cung mo Shopee va mo khoa audio
    onClick: onUnlock,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="relative max-h-[95vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-[#123A58] p-5 shadow-xl scrollbar-hide">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/40 text-xl text-white hover:bg-white/10"
          aria-label="Đóng"
        >
          ✕
        </button>

        <p className="mt-9 px-2 text-center text-lg font-bold leading-snug text-white">
          Bạn xác nhận bấm &quot;Đồng Ý mở Shopee và tham khảo sản phẩm&quot; là
          hoàn toàn tình nguyện. Bạn cũng có thể bấm X ở góc để đóng.
        </p>

        <a
          {...linkProps}
          className="mx-auto mt-4 block w-fit max-w-full truncate rounded-full border border-[#B8F23A] px-4 py-2 font-mono text-sm text-[#B8F23A] hover:bg-[#B8F23A]/10"
        >
          › {shopeeUrl}
        </a>

        {imageUrl && (
          <a {...linkProps} className="mt-4 block overflow-hidden rounded-xl">
            {/* Anh do admin tai len, co the tu bat ky domain nao */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Sản phẩm trên Shopee"
              className="block w-full object-contain"
            />
          </a>
        )}

        <a
          {...linkProps}
          className="mt-4 block truncate rounded-lg bg-linear-to-r from-[#B8F23A] to-[#D4F76A] px-4 py-3 text-center font-bold text-[#0D2A40] hover:opacity-90"
        >
          {shopeeUrl}
        </a>

        <p className="mt-3 text-center text-sm text-white/60">
          Lưu ý: Quảng Cáo trên chỉ xuất hiện 1 lần trong ngày, mong Quý độc giả
          ủng hộ.
        </p>
      </div>
    </div>
  );
}

export default AdGateModal;
