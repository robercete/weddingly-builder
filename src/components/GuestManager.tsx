import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

interface WeddingGuest {
  id: string;
  firstName: string;
  lastName: string;
  maxAdults: number;
  maxChildren: number;
  attendingAdults: number | null;
  attendingChildren: number | null;
  attending: boolean | null;
  email: string | null;
  dietaryRestrictions: string | null;
  message: string | null;
  respondedAt: string | null;
}

interface GuestForm {
  firstName: string;
  lastName: string;
  maxAdults: number;
  maxChildren: number;
  dietaryRestrictions: string;
}

const emptyForm: GuestForm = {
  firstName: '',
  lastName: '',
  maxAdults: 1,
  maxChildren: 0,
  dietaryRestrictions: '',
};

export default function GuestManager() {
  const [guests, setGuests] = useState<WeddingGuest[]>([]);
  const [form, setForm] = useState<GuestForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    void fetchGuests();
  }, []);

  const fetchGuests = async () => {
    try {
      const response = await fetch('/api/admin/guests');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudieron cargar los invitados');
      setGuests(data.guests);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al cargar los invitados');
    } finally {
      setLoading(false);
    }
  };

  const saveGuest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editingId ? `/api/admin/guests/${editingId}` : '/api/admin/guests',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            maxAdults: Number(form.maxAdults),
            maxChildren: Number(form.maxChildren),
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar el invitado');

      toast.success(editingId ? 'Invitado actualizado' : 'Invitado añadido');
      setForm(emptyForm);
      setEditingId(null);
      await fetchGuests();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al guardar el invitado');
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (guest: WeddingGuest) => {
    setEditingId(guest.id);
    setForm({
      firstName: guest.firstName,
      lastName: guest.lastName,
      maxAdults: guest.maxAdults,
      maxChildren: guest.maxChildren,
      dietaryRestrictions: guest.dietaryRestrictions ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteGuest = async (guest: WeddingGuest) => {
    if (!window.confirm(`¿Eliminar a ${guest.firstName} ${guest.lastName}?`)) return;
    try {
      const response = await fetch(`/api/admin/guests/${guest.id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo eliminar el invitado');
      setGuests((current) => current.filter((item) => item.id !== guest.id));
      if (editingId === guest.id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      toast.success('Invitado eliminado');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al eliminar el invitado');
    }
  };

  const exportGuests = async () => {
    setExporting(true);
    try {
      const response = await fetch('/api/admin/guests/export');
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'No se pudo exportar la lista');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `invitados-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Lista de invitados exportada');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo exportar la lista');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <div className="py-10 text-center">Cargando invitados...</div>;
  }

  const confirmedYes = guests.filter(
    (guest) => guest.respondedAt && guest.attending === true,
  );
  const confirmedNo = guests.filter(
    (guest) => guest.respondedAt && guest.attending === false,
  );
  const confirmedAdults = confirmedYes.reduce(
    (sum, guest) => sum + (guest.attendingAdults ?? 0),
    0,
  );
  const confirmedChildren = confirmedYes.reduce(
    (sum, guest) => sum + (guest.attendingChildren ?? 0),
    0,
  );
  const maxAdultsTotal = guests.reduce(
    (sum, guest) => sum + guest.maxAdults,
    0,
  );
  const maxChildrenTotal = guests.reduce(
    (sum, guest) => sum + guest.maxChildren,
    0,
  );

  return (
    <div className="space-y-6">
      <section className="rounded-lg border bg-white p-5">
        <h2 className="mb-4 text-lg font-semibold">
          {editingId ? 'Editar invitado' : 'Añadir invitado'}
        </h2>
        <form onSubmit={saveGuest} className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium">
            Nombre
            <Input
              value={form.firstName}
              onChange={(event) =>
                setForm({ ...form, firstName: event.target.value })
              }
              maxLength={100}
              required
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium">
            Primer apellido
            <Input
              value={form.lastName}
              onChange={(event) =>
                setForm({ ...form, lastName: event.target.value })
              }
              maxLength={100}
              required
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium">
            Invitaciones de adultos
            <Input
              type="number"
              min={0}
              max={100}
              value={form.maxAdults}
              onChange={(event) =>
                setForm({ ...form, maxAdults: Number(event.target.value) })
              }
              required
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium">
            Invitaciones de niños
            <Input
              type="number"
              min={0}
              max={100}
              value={form.maxChildren}
              onChange={(event) =>
                setForm({ ...form, maxChildren: Number(event.target.value) })
              }
              required
              className="mt-1"
            />
          </label>
          <label className="text-sm font-medium md:col-span-2">
            Alergias o restricciones alimentarias
            <Textarea
              value={form.dietaryRestrictions}
              onChange={(event) =>
                setForm({ ...form, dietaryRestrictions: event.target.value })
              }
              maxLength={1000}
              className="mt-1"
            />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Añadir invitado'}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-lg border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h2 className="text-lg font-semibold">
              Lista de invitados ({guests.length})
            </h2>
            <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
              Sí: {confirmedYes.length}
            </span>
            <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
              No: {confirmedNo.length}
            </span>
            <span
              className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-700"
              title="Adultos confirmados / pases máximos de adultos"
            >
              Adultos: {confirmedAdults} / {maxAdultsTotal}
            </span>
            <span
              className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-700"
              title="Niños confirmados / pases máximos de niños"
            >
              Niños: {confirmedChildren} / {maxChildrenTotal}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void exportGuests()}
            disabled={exporting}
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exportando...' : 'Exportar CSV'}
          </Button>
        </div>
        {guests.length === 0 ? (
          <p className="p-8 text-center text-gray-500">
            Todavía no hay invitados. Añade el primero usando el formulario.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Invitado</th>
                  <th className="px-4 py-3">Pases máx.</th>
                  <th className="px-4 py-3">Respuesta</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3">Restricciones alimentarias</th>
                  <th className="px-4 py-3">Mensaje</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {guests.map((guest) => (
                  <tr key={guest.id}>
                    <td className="px-4 py-3 font-medium">
                      {guest.firstName} {guest.lastName}
                    </td>
                    <td className="px-4 py-3">
                      {guest.maxAdults} adultos · {guest.maxChildren} niños
                    </td>
                    <td className="px-4 py-3">
                      {guest.respondedAt
                        ? `${guest.attending ? 'Asiste' : 'No asiste'} · ${guest.attendingAdults ?? 0} adultos, ${guest.attendingChildren ?? 0} niños`
                        : 'Pendiente'}
                    </td>
                    <td className="px-4 py-3">{guest.email || '—'}</td>
                    <td className="max-w-xs px-4 py-3 whitespace-normal">
                      {guest.dietaryRestrictions || '—'}
                    </td>
                    <td className="max-w-xs px-4 py-3 whitespace-normal">
                      {guest.message || '—'}
                    </td>
                    <td className="px-4 py-3">
                      {guest.respondedAt
                        ? new Date(guest.respondedAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => startEditing(guest)}
                        >
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => void deleteGuest(guest)}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
