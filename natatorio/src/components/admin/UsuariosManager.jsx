import React, { useEffect, useState } from "react";
import { Card, Form, Button, Badge, Alert, Modal, Row, Col, Spinner } from "react-bootstrap";
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";

const ROL_LABEL = { profesor: "Profesor", atleta: "Atleta" };

export default function UsuariosManager() {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("todos");
  const [error, setError] = useState("");

  // Edición
  const [editando, setEditando] = useState(null); // usuario en edición
  const [form, setForm] = useState({ fullName: "", age: "", sex: "femenino", role: "atleta" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "users"),
      (snap) => {
        setUsuarios(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => {
        setError("No se pudo cargar el listado de usuarios.");
        setLoading(false);
      }
    );
    return unsub;
  }, []);

  const q = busqueda.trim().toLowerCase();
  const visibles = usuarios
    .filter((u) => filtroRol === "todos" || u.role === filtroRol)
    .filter(
      (u) =>
        !q ||
        (u.fullName || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
    )
    .sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""));

  const abrirEdicion = (u) => {
    setError("");
    setEditando(u);
    setForm({
      fullName: u.fullName || "",
      age: u.age ?? "",
      sex: u.sex || "femenino",
      role: u.role || "atleta",
    });
  };

  const esUno = (u) => u.id === user.uid;

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (saving || !editando) return;
    if (!form.fullName.trim() || !form.age) {
      setError("Completá nombre y edad.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateDoc(doc(db, "users", editando.id), {
        fullName: form.fullName.trim(),
        age: Number(form.age),
        sex: form.sex,
        role: form.role,
      });
      setEditando(null);
    } catch (err) {
      setError("No se pudo guardar el usuario. Revisá las reglas de Firestore.");
    } finally {
      setSaving(false);
    }
  };

  const handleEliminar = async (u) => {
    if (deletingId) return;
    if (esUno(u)) return;
    const ok = window.confirm(
      `¿Eliminar a "${u.fullName}"?\n\nSe borra su perfil de la app. Sus tiempos ya registrados se conservan. Su cuenta de acceso sigue existiendo: si vuelve a ingresar, se le va a pedir completar el perfil de nuevo.`
    );
    if (!ok) return;
    setDeletingId(u.id);
    setError("");
    try {
      await deleteDoc(doc(db, "users", u.id));
    } catch (err) {
      setError("No se pudo eliminar el usuario. Revisá las reglas de Firestore.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <Card className="swim-card mb-3">
        <Card.Body>
          <Row className="g-2">
            <Col xs={12} sm={8}>
              <Form.Control
                placeholder="Buscar por nombre o correo"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </Col>
            <Col xs={12} sm={4}>
              <Form.Select value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)}>
                <option value="todos">Todos los perfiles</option>
                <option value="atleta">Atletas</option>
                <option value="profesor">Profesores</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {error && !editando && (
        <Alert variant="danger" className="py-2 small" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}

      <div className="small text-swim-muted mb-2">
        {loading ? "Cargando…" : `${visibles.length} de ${usuarios.length} usuario${usuarios.length === 1 ? "" : "s"}`}
      </div>

      <div className="d-flex flex-column gap-2">
        {visibles.map((u) => (
          <Card key={u.id} className="swim-card">
            <Card.Body className="py-3">
              <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                <div style={{ minWidth: 0 }}>
                  <div className="fw-semibold text-truncate">
                    {u.fullName || "(sin nombre)"}
                    {esUno(u) && <span className="text-swim-muted small"> · vos</span>}
                  </div>
                  <div className="small text-swim-muted text-truncate">{u.email || "—"}</div>
                  <div className="small text-swim-muted">
                    {u.age ? `${u.age} años` : "Edad sin cargar"} · {u.sex || "—"}
                  </div>
                </div>
                <Badge bg={null} className="badge-swim-neutral flex-shrink-0">
                  {ROL_LABEL[u.role] || u.role || "—"}
                </Badge>
              </div>
              <div className="d-flex gap-2 mt-3">
                <Button size="sm" className="btn-swim-outline border" onClick={() => abrirEdicion(u)}>
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline-danger"
                  disabled={esUno(u) || deletingId === u.id}
                  title={esUno(u) ? "No podés eliminar tu propio usuario" : "Eliminar"}
                  onClick={() => handleEliminar(u)}
                >
                  {deletingId === u.id ? <Spinner size="sm" animation="border" /> : "Eliminar"}
                </Button>
              </div>
            </Card.Body>
          </Card>
        ))}
        {!loading && visibles.length === 0 && (
          <div className="small text-swim-muted">No hay usuarios que coincidan con la búsqueda.</div>
        )}
      </div>

      <Modal show={!!editando} onHide={() => !saving && setEditando(null)} centered contentClassName="swim-modal">
        <Form onSubmit={handleGuardar}>
          <Modal.Header closeButton closeVariant="white">
            <Modal.Title className="fs-5">Editar usuario</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && editando && <Alert variant="danger" className="py-2 small">{error}</Alert>}
            <Form.Group className="mb-3">
              <Form.Label className="small text-swim-muted">Correo</Form.Label>
              <Form.Control className="swim-input" value={editando?.email || ""} disabled />
              <Form.Text className="text-swim-muted">
                El correo es el de la cuenta de acceso y no se puede cambiar desde acá.
              </Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small text-swim-muted">Nombre completo</Form.Label>
              <Form.Control
                className="swim-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </Form.Group>
            <Row className="g-2 mb-3">
              <Col xs={6}>
                <Form.Label className="small text-swim-muted">Edad</Form.Label>
                <Form.Control
                  className="swim-input"
                  type="number"
                  min="1"
                  max="120"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </Col>
              <Col xs={6}>
                <Form.Label className="small text-swim-muted">Sexo</Form.Label>
                <Form.Select
                  className="swim-input"
                  value={form.sex}
                  onChange={(e) => setForm({ ...form, sex: e.target.value })}
                >
                  <option value="femenino">Femenino</option>
                  <option value="masculino">Masculino</option>
                  <option value="otro">Otro</option>
                </Form.Select>
              </Col>
            </Row>
            <Form.Group>
              <Form.Label className="small text-swim-muted">Perfil</Form.Label>
              <Form.Select
                className="swim-input"
                value={form.role}
                disabled={editando && esUno(editando)}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="atleta">Atleta</option>
                <option value="profesor">Profesor</option>
              </Form.Select>
              {editando && esUno(editando) && (
                <Form.Text className="text-swim-muted">
                  No podés cambiar tu propio perfil, para no quedarte sin acceso de profesor.
                </Form.Text>
              )}
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button className="btn-swim-outline border" disabled={saving} onClick={() => setEditando(null)}>
              Cancelar
            </Button>
            <Button type="submit" className="btn-swim-cyan" disabled={saving}>
              {saving ? <Spinner size="sm" animation="border" /> : "Guardar"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}
