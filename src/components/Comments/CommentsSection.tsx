import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { MessageSquare, Send, Edit2, Trash2, User, X } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

type CommentsSectionProps = {
  movieId: Id<'movies'>;
};

export function CommentsSection({ movieId }: CommentsSectionProps) {
  const [newComment, setNewComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const { profile } = useAuthStore();
  const isAuthenticated = !!profile;
  const userId = profile?.id;
  const commentsRaw = useQuery(api.comments.getByMovie, { movie_id: movieId });
  const createComment = useMutation(api.comments.create);
  const updateComment = useMutation(api.comments.update);
  const deleteComment = useMutation(api.comments.remove);

  const comments = commentsRaw ?? [];
  const sortedComments = [...comments].sort((a, b) => {
    const timeA = a._creationTime;
    const timeB = b._creationTime;
    return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;
    if (!isAuthenticated && !guestName.trim()) return;

    setSubmitting(true);
    try {
      await createComment({
        movie_id: movieId,
        content: newComment.trim(),
        userId,
        guest_name: isAuthenticated ? undefined : guestName.trim(),
      });
      setNewComment('');
      if (!isAuthenticated) setGuestName('');
    } catch (error) {
      console.error('Failed to post comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (id: Id<'comments'>) => {
    if (!editContent.trim() || submitting) return;
    
    setSubmitting(true);
    try {
      await updateComment({ id, content: editContent.trim(), userId });
      setEditingId(null);
      setEditContent('');
    } catch (error) {
      console.error('Failed to update comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<'comments'>) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment({ id, userId });
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  const startEdit = (comment: any) => {
    setEditingId(comment._id);
    setEditContent(comment.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-surface-800 rounded-2xl border border-surface-600 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600">
        <div className="flex items-center gap-2">
          <MessageSquare size={20} className="text-brand-400" />
          <h2 className="text-white font-bold text-lg">
            Comments {comments.length > 0 && `(${comments.length})`}
          </h2>
        </div>
        {comments.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSortOrder('newest')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sortOrder === 'newest'
                  ? 'bg-brand-500 text-white'
                  : 'bg-surface-700 text-neutral-400 hover:text-white'
              }`}
            >
              Newest
            </button>
            <button
              onClick={() => setSortOrder('oldest')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sortOrder === 'oldest'
                  ? 'bg-brand-500 text-white'
                  : 'bg-surface-700 text-neutral-400 hover:text-white'
              }`}
            >
              Oldest
            </button>
          </div>
        )}
      </div>

      {/* New Comment Form */}
      <form onSubmit={handleSubmit} className="p-6 border-b border-surface-600">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-700 flex items-center justify-center flex-shrink-0">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              <User size={18} className="text-neutral-500" />
            )}
          </div>
          <div className="flex-1">
            {!isAuthenticated && (
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your name (required)"
                maxLength={50}
                className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm mb-2"
              />
            )}
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
              maxLength={1000}
              className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-neutral-500 text-xs">{newComment.length}/1000</span>
              <button
                type="submit"
                disabled={!newComment.trim() || submitting || (!isAuthenticated && !guestName.trim())}
                className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-surface-700 disabled:text-neutral-500 text-white font-semibold rounded-lg transition-all text-sm"
              >
                <Send size={14} />
                {submitting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Comments List */}
      <div className="divide-y divide-surface-600/50">
        {sortedComments.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare size={48} className="mx-auto text-neutral-600 mb-3" />
            <p className="text-neutral-400 text-sm">No comments yet</p>
            <p className="text-neutral-500 text-xs mt-1">Be the first to share your thoughts!</p>
          </div>
        ) : (
          sortedComments.map((comment) => {
            const isOwner = userId === comment.user_id;
            const isEditing = editingId === comment._id;

            return (
              <div key={comment._id} className="p-6 hover:bg-surface-750 transition-colors">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-700 flex items-center justify-center flex-shrink-0">
                    {comment.user_avatar ? (
                      <img src={comment.user_avatar} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <User size={18} className="text-neutral-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="text-white font-semibold text-sm">{comment.guest_name ?? comment.user_name ?? 'Anonymous'}</p>
                        <p className="text-neutral-500 text-xs">
                          {formatTime(comment._creationTime)}
                          {comment.edited && ' (edited)'}
                        </p>
                      </div>
                      {isOwner && !isEditing && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => startEdit(comment)}
                            className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(comment._id as Id<'comments'>)}
                            className="w-8 h-8 rounded-lg bg-error-600/20 hover:bg-error-600/40 flex items-center justify-center text-error-400 transition-all"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          rows={3}
                          maxLength={1000}
                          className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-brand-500"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(comment._id as Id<'comments'>)}
                            disabled={!editContent.trim() || submitting}
                            className="px-3 py-1.5 bg-brand-500 hover:bg-brand-400 disabled:bg-surface-700 text-white text-xs font-semibold rounded-lg transition-all"
                          >
                            {submitting ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="px-3 py-1.5 bg-surface-700 hover:bg-surface-600 text-neutral-300 text-xs rounded-lg transition-all"
                          >
                            Cancel
                          </button>
                          <span className="text-neutral-500 text-xs ml-auto">
                            {editContent.length}/1000
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {comment.content}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
