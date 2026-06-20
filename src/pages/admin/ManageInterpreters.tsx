import { useState, useEffect } from 'react';
import { Users, Plus, Pencil, Trash2, X, Save, CheckCircle, AlertCircle, Film } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { Id } from '@convex/_generated/dataModel';
import { MediaInput } from '../../components/MediaInput/MediaInput';

type Interpreter = {
  _id: Id<'interpreters'>;
  name: string;
  bio?: string;
  image_url?: string;
  movie_count?: number;
};

type InterpreterForm = {
  name: string;
  bio: string;
  image_url: string;
};

type Notification = { type: 'success' | 'error'; message: string } | null;

export function ManageInterpreters() {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInterpreter, setEditingInterpreter] = useState<Interpreter | null>(null);
  const [form, setForm] = useState<InterpreterForm>({ name: '', bio: '', image_url: '' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notification>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const interpretersRaw = useQuery(api.interpreters.getWithMovieCount);
  const createMutation = useMutation(api.interpreters.create);
  const updateMutation = useMutation(api.interpreters.update);
  const removeMutation = useMutation(api.interpreters.remove);

  const interpreters = interpretersRaw ?? [];
  const loading = interpretersRaw === undefined;

  const filtered = interpreters.filter((i) =>
    !search || i.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm({ name: '', bio: '', image_url: '' });
    setEditingInterpreter(null);
    setShowAddModal(true);
    setValidationErrors({});
  };

  const openEdit = (interpreter: Interpreter) => {
    setForm({
      name: interpreter.name,
      bio: interpreter.bio ?? '',
      image_url: interpreter.image_url ?? '',
    });
    setEditingInterpreter(interpreter);
    setShowAddModal(true);
    setValidationErrors({});
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingInterpreter(null);
    setForm({ name: '', bio: '', image_url: '' });
    setValidationErrors({});
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      setNotification({ type: 'error', message: 'Please fix validation errors' });
      return;
    }

    setSaving(true);
    try {
      if (editingInterpreter) {
        await updateMutation({
          id: editingInterpreter._id,
          name: form.name,
          bio: form.bio || undefined,
          image_url: form.image_url || undefined,
        });
        setNotification({ type: 'success', message: `"${form.name}" updated successfully!` });
      } else {
        await createMutation({
          name: form.name,
          bio: form.bio || undefined,
          image_url: form.image_url || undefined,
        });
        setNotification({ type: 'success', message: `"${form.name}" created successfully!` });
      }
      closeModal();
    } catch (error) {
      setNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: Id<'interpreters'>, name: string) => {
    if (!window.confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    setDeleting(id);
    try {
      await removeMutation({ id });
      setNotification({ type: 'success', message: `"${name}" deleted successfully` });
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to delete interpreter' });
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  return (
    <div className="p-6 animate-fade-in">
      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border animate-fade-in ${
            notification.type === 'success'
              ? 'bg-success-500/10 border-success-500/30 text-success-400'
              : 'bg-error-500/10 border-error-500/30 text-error-400'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-2 hover:opacity-70">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Interpreters</h1>
          <p className="text-neutral-500 text-sm mt-1">Abasobanuzi / Actors & Voice Artists</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-lg transition-all shadow-glow text-sm"
        >
          <Plus size={16} />
          Add Interpreter
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search interpreters..."
          className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm"
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square rounded-full bg-surface-700 mb-2" />
                <div className="h-4 bg-surface-700 rounded w-3/4 mx-auto" />
              </div>
            ))
          : filtered.length === 0
          ? (
            <div className="col-span-full text-center text-neutral-500 py-16 bg-surface-800 rounded-xl border border-surface-600">
              <Users size={40} className="mx-auto mb-3 opacity-30" />
              <p>No interpreters found.</p>
            </div>
          )
          : filtered.map((interpreter) => (
              <div
                key={interpreter._id}
                className="group relative bg-surface-800 rounded-xl p-4 border border-surface-600 hover:border-brand-500/40 transition-all"
              >
                {/* Image */}
                <div className="relative aspect-square rounded-full overflow-hidden bg-surface-700 mb-3">
                  {interpreter.image_url ? (
                    <img
                      src={interpreter.image_url}
                      alt={interpreter.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Users size={32} className="text-neutral-500" />
                    </div>
                  )}
                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => openEdit(interpreter)}
                      className="w-8 h-8 rounded-lg bg-brand-500 hover:bg-brand-400 flex items-center justify-center text-white transition-all"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(interpreter._id, interpreter.name)}
                      disabled={deleting === interpreter._id}
                      className="w-8 h-8 rounded-lg bg-error-600 hover:bg-error-500 flex items-center justify-center text-white transition-all disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Info */}
                <h3 className="text-white font-semibold text-sm text-center truncate mb-1">
                  {interpreter.name}
                </h3>
                {interpreter.movie_count !== undefined && (
                  <div className="flex items-center justify-center gap-1 text-xs text-brand-400">
                    <Film size={12} />
                    <span>{interpreter.movie_count} movie{interpreter.movie_count !== 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>
            ))}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={closeModal}
          />
          <div className="relative bg-surface-800 rounded-2xl border border-surface-600 w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-600">
              <h2 className="text-white font-bold text-lg">
                {editingInterpreter ? 'Edit Interpreter' : 'Add Interpreter'}
              </h2>
              <button
                onClick={closeModal}
                className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-surface-600 flex items-center justify-center text-neutral-400 hover:text-white transition-all"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                  Name <span className="text-error-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Enter interpreter name"
                  className={`w-full bg-surface-700 border rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm ${
                    validationErrors.name ? 'border-error-500' : 'border-surface-500'
                  }`}
                />
                {validationErrors.name && (
                  <p className="text-error-400 text-xs mt-1">{validationErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                  Bio / Description
                </label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                  placeholder="Brief bio or description..."
                  rows={3}
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-brand-500 text-sm resize-none"
                />
              </div>

              <MediaInput
                label="Profile Photo"
                value={form.image_url}
                onChange={(v) => setForm((f) => ({ ...f, image_url: v }))}
                accept="image"
                placeholder="https://..."
                preview
              />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-600">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-surface-700 hover:bg-surface-600 border border-surface-500 text-neutral-300 hover:text-white text-sm font-medium rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-brand-500 hover:bg-brand-400 disabled:bg-brand-700 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-all shadow-glow"
              >
                <Save size={14} />
                {saving ? 'Saving...' : editingInterpreter ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
