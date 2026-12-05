import React from "react";
import { Container, Tabs, Tab } from "react-bootstrap";
import PageHeader from "../components/PageHeader";
import EstilosManager from "../components/admin/EstilosManager";
import DistanciasManager from "../components/admin/DistanciasManager";
import UsuariosManager from "../components/admin/UsuariosManager";

export default function ConfiguracionAdmin() {
  return (
    <div className="min-vh-100 swim-safe-bottom">
      <PageHeader
        title="Configuración"
        subtitle="Estilos, distancias y usuarios de la aplicación"
      />
      <Container fluid="lg">
        <Tabs defaultActiveKey="estilos" className="swim-tabs mb-3">
          <Tab eventKey="estilos" title="Estilos">
            <EstilosManager />
          </Tab>
          <Tab eventKey="distancias" title="Distancias">
            <DistanciasManager />
          </Tab>
          <Tab eventKey="usuarios" title="Usuarios">
            <UsuariosManager />
          </Tab>
        </Tabs>
      </Container>
    </div>
  );
}
