import { listAdminCommentsAction } from "@/actions/comment.actions";
import CommentManager from "@/components/comment/CommentManager";

export const dynamic = "force-dynamic";

export default async function CommentsPage() {
  const { data, error } = await listAdminCommentsAction("super");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-white">Bình luận</h1>
      {data ? (
        <CommentManager scope="super" initial={data} />
      ) : (
        <p className="text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}
