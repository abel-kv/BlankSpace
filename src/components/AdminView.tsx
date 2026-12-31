import { PenLine, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest } from '../lib/api.ts';
import {
  FEATURE_OPTIONS,
  type Category,
  type RankedTemplate,
  type UserProfile,
} from '../shared/types.ts';

interface AdminViewProps {
  adminToken: string | null;
  templates: RankedTemplate[];
  categories: Category[];
  onRefreshData: () => void;
}

type AdminTab = 'templates' | 'categories' | 'users';

export function AdminView({
  adminToken,
  templates,
  categories,
  onRefreshData,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('templates');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<RankedTemplate | null>(null);

  // Template form state
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [audience, setAudience] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>(['Services', 'Contact Form']);
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [html, setHtml] = useState('');
  const [css, setCss] = useState('');
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);

  // Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (tab === 'users') {
      apiRequest<{ users: UserProfile[] }>('/api/admin/users', { tokenOverride: adminToken })
        .then((res) => setUsers(res.users))
        .catch(() => setUsers([]));
    }
  }, [tab, adminToken]);

  const openNewTemplate = () => {
    setEditing(null);
    setName('');
    setCategoryId(categories[0]?.id || 'cat-small-biz');
    setAudience('');
    setDescription('');
    setTags(['Services', 'Contact Form']);
    setStatus('published');
    setHtml(
      `<section class="custom-hero">\n  <div class="wrap">\n    <h1>Your Headline</h1>\n    <p>Describe what makes your service helpful.</p>\n    <a href="#contact" class="btn">Contact Us</a>\n  </div>\n</section>`,
    );
    setCss(
      `body{margin:0;font-family:'DM Sans',sans-serif;color:#111318}\n.wrap{max-width:960px;margin:0 auto;padding:72px 24px}\n.btn{display:inline-block;background:#1D4ED8;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none}`,
    );
    setFormErr('');
    setEditorOpen(true);
  };

  const openEditTemplate = (tpl: RankedTemplate) => {
    setEditing(tpl);
    setName(tpl.name);
    setCategoryId(tpl.categoryId);
    setAudience(tpl.audience);
    setDescription(tpl.description);
    setTags(tpl.tags);
    setStatus(tpl.status);
    setHtml(tpl.html);
    setCss(tpl.css);
    setFormErr('');
    setEditorOpen(true);
  };

  const saveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFormErr('');
    const cat = categories.find((c) => c.id === categoryId);
    try {
      if (editing) {
        await apiRequest(`/api/templates/${editing.id}`, {
          method: 'PATCH',
          tokenOverride: adminToken,
          body: JSON.stringify({
            name,
            categoryId,
            categoryName: cat?.name || editing.categoryName,
            audience,
            description,
            tags,
            status,
            html,
            css,
          }),
        });
      } else {
        await apiRequest('/api/templates', {
          method: 'POST',
          tokenOverride: adminToken,
          body: JSON.stringify({
            name,
            categoryId,
            categoryName: cat?.name || 'Small Business',
            audience,
            description,
            tags,
            status,
            html,
            css,
          }),
        });
      }
      setEditorOpen(false);
      onRefreshData();
    } catch (err) {
      setFormErr(err instanceof Error ? err.message : 'Failed to save template.');
    } finally {
      setBusy(false);
    }
  };

  const removeTemplate = async (id: string) => {
    await apiRequest(`/api/templates/${id}`, { method: 'DELETE', tokenOverride: adminToken });
    setConfirmDeleteId(null);
    onRefreshData();
  };

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await apiRequest('/api/categories', {
      method: 'POST',
      tokenOverride: adminToken,
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    setCatName('');
    setCatDesc('');
    onRefreshData();
  };

  const deleteCategory = async (id: string) => {
    await apiRequest(`/api/categories/${id}`, { method: 'DELETE', tokenOverride: adminToken });
    onRefreshData();
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E4E7EC]">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#111318]">
            Admin Console
          </h1>
          <p className="text-sm text-[#525866] mt-1">
            Manage templates, categories, and registered accounts across BlankSpace.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F1F3F5] rounded-lg">
            {(
              [
                { id: 'templates', label: `Templates (${templates.length})` },
                { id: 'categories', label: `Categories (${categories.length})` },
                { id: 'users', label: 'Users' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                  tab === item.id ? 'bg-white text-[#111318] shadow-xs' : 'text-[#525866]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'templates' && (
            <button
              type="button"
              onClick={openNewTemplate}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Template
            </button>
          )}
        </div>
      </div>

      {/* Templates Table (F7) */}
      {tab === 'templates' && (
        <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[720px]">
            <thead className="border-b border-[#E4E7EC] bg-[#F8F9FA] text-xs font-medium text-[#525866]">
              <tr>
                <th className="py-3 px-4">Template</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Tags</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F5]">
              {templates.map((tpl) => (
                <tr key={tpl.id} className="hover:bg-[#F8F9FA]/70">
                  <td className="py-3 px-4 font-medium text-[#111318]">{tpl.name}</td>
                  <td className="py-3 px-4 text-[#525866]">{tpl.categoryName}</td>
                  <td className="py-3 px-4 text-[#525866]">
                    {tpl.source === 'builtin' ? 'Built-in' : 'Captured'}
                  </td>
                  <td className="py-3 px-4 text-[#525866]">
                    {tpl.status === 'published' ? 'Published' : 'Draft'}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#6B7280] max-w-[220px] truncate">
                    {tpl.tags.join(' · ')}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Edit ${tpl.name}`}
                        onClick={() => openEditTemplate(tpl)}
                        className="p-1.5 text-[#525866] hover:text-[#111318] hover:bg-[#F1F3F5] rounded-md cursor-pointer"
                      >
                        <PenLine className="w-4 h-4" />
                      </button>
                      {confirmDeleteId === tpl.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void removeTemplate(tpl.id)}
                            className="px-2 py-1 text-xs font-medium text-white bg-[#DC2626] rounded cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-xs text-[#525866] hover:bg-[#F1F3F5] rounded cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${tpl.name}`}
                          onClick={() => setConfirmDeleteId(tpl.id)}
                          className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-xl divide-y divide-[#F1F3F5]">
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#111318]">{cat.name}</div>
                  <p className="text-xs text-[#525866] mt-0.5">{cat.description}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${cat.name}`}
                  onClick={() => void deleteCategory(cat.id)}
                  className="p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={addCategory}
            className="lg:col-span-4 bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-semibold text-[#111318]">
              Add Category
            </h2>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Category name"
              className="w-full px-3 py-2 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
            />
            <textarea
              rows={2}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Short description"
              className="w-full px-3 py-2 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Create Category
            </button>
          </form>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="border-b border-[#E4E7EC] bg-[#F8F9FA] text-xs font-medium text-[#525866]">
              <tr>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Area of work</th>
                <th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F5]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-medium text-[#111318]">{u.name}</td>
                  <td className="py-3 px-4 text-[#525866] font-mono text-xs">{u.email}</td>
                  <td className="py-3 px-4 text-[#525866] capitalize">{u.role}</td>
                  <td className="py-3 px-4 text-[#525866]">{u.workArea}</td>
                  <td className="py-3 px-4 text-[#6B7280] text-xs tabular-nums">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Template Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#111318]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit template' : 'Add template'}
        >
          <form
            onSubmit={saveTemplate}
            className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#E4E7EC] p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-[#111318]">
                {editing ? `Edit ${editing.name}` : 'New template'}
              </h2>
              <button
                type="button"
                aria-label="Close template form"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-lg text-[#525866] hover:bg-[#F1F3F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  Template name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  Target audience
                </label>
                <input
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="Consultants & local practices"
                  className="w-full px-3 py-2 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
                  className="w-full px-3 py-2 text-sm border border-[#CBD2DC] rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111318] mb-1">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-[#111318] mb-1.5">Feature tags</p>
              <div className="flex flex-wrap gap-1.5">
                {FEATURE_OPTIONS.map((feat) => {
                  const selected = tags.includes(feat);
                  return (
                    <button
                      key={feat}
                      type="button"
                      onClick={() =>
                        setTags((prev) =>
                          prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat],
                        )
                      }
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                        selected
                          ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                          : 'border-[#E4E7EC] text-[#525866]'
                      }`}
                    >
                      {feat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  HTML markup (sanitized server-side)
                </label>
                <textarea
                  rows={8}
                  required
                  value={html}
                  onChange={(e) => setHtml(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111318] mb-1">
                  CSS styles
                </label>
                <textarea
                  rows={8}
                  value={css}
                  onChange={(e) => setCss(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#CBD2DC] rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            </div>

            {formErr && <p className="text-sm text-[#B91C1C]">{formErr}</p>}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E4E7EC]">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2 text-sm font-medium text-[#525866] hover:bg-[#F1F3F5] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                {busy ? 'Saving…' : editing ? 'Save Template' : 'Create Template'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
