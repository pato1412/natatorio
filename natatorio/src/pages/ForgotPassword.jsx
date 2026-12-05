import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(traducirError(err.code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container fluid className="min-vh-100 d-flex align-items-center justify-content-center py-5 px-3">
      <Row className="w-100 justify-content-center">
        <Col xs={12} sm={10} md={7} lg={5} xl={4}>
          <div className="text-center mb-4">
            <img src="/logo-mark.png" alt="Aqua Metrics" height="72" style={{ objectFit: "contain" }} />
            <div className="fw-bold fs-4 text-white mt-2">Aqua Metrics</div>
            <h1 className="fw-bold fs-3 mt-3 text-white">Recuperar contraseña</h1>
          </div>

          <Card className="swim-card p-3 p-sm-4">
            <Card.Body>
              {sent ? (
                <div className="text-center">
                  <div className="fs-4 mb-2">✉️</div>
                  <div className="fw-bold mb-2">Revisá tu correo</div>
                  <p className="small text-swim-muted mb-3">
                    Si <span className="text-white">{email.trim()}</span> está registrado con contraseña, te
                    enviamos un enlace para elegir una nueva. Si no lo ves en unos minutos, mirá la carpeta de
                    spam.
                  </p>
                  <p className="small text-swim-muted mb-3">
                    Si te registraste con Google o Facebook, no tenés contraseña: ingresá con esos botones.
                  </p>
                  <Link to="/login" className="btn btn-swim-cyan w-100">
                    Volver a iniciar sesión
                  </Link>
                </div>
              ) : (
                <Form onSubmit={handleSubmit}>
                  <p className="small text-swim-muted">
                    Ingresá el correo con el que te registraste y te enviamos un enlace para crear una
                    contraseña nueva.
                  </p>
                  <Form.Group className="mb-3">
                    <Form.Control
                      type="email"
                      placeholder="Correo electrónico"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </Form.Group>
                  {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}
                  <div className="d-grid">
                    <Button type="submit" className="btn-swim-cyan" disabled={busy}>
                      {busy ? <Spinner size="sm" animation="border" /> : "Enviar enlace"}
                    </Button>
                  </div>
                </Form>
              )}
            </Card.Body>
          </Card>

          {!sent && (
            <div className="text-center mt-3 small text-swim-muted">
              <Link to="/login" className="text-swim-cyan">← Volver a iniciar sesión</Link>
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
}

function traducirError(code) {
  const map = {
    "auth/invalid-email": "El correo no es válido.",
    "auth/user-not-found": "No existe una cuenta con ese correo.",
    "auth/too-many-requests": "Demasiados intentos. Esperá unos minutos e intentá de nuevo.",
    "auth/network-request-failed": "Fallo de conexión. Intenta de nuevo.",
  };
  return map[code] || "No se pudo enviar el correo. Intenta de nuevo.";
}
