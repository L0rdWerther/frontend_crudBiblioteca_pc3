import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import './App.css';
import LivrosPage from './pages/LivrosPage';
import AlunosPage from './pages/AlunosPage';
import EmprestimosPage from './pages/EmprestimosPage';
import RelatorioPage from './pages/RelatorioPage';

const { Header, Content } = Layout;

function Navigation() {
  const location = useLocation();
  const items = [
    { key: '/', label: <Link to="/">Empréstimos</Link> },
    { key: '/livros', label: <Link to="/livros">Livros</Link> },
    { key: '/alunos', label: <Link to="/alunos">Alunos</Link> },
    { key: '/relatorio', label: <Link to="/relatorio">Relatório Geral</Link> }
  ];

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <span className="app-brand">Biblioteca Universitária</span>
        <Menu className="app-menu" theme="dark" mode="horizontal" selectedKeys={[location.pathname]} items={items} />
      </Header>
      <Content className="app-content">
        <Routes>
          <Route path="/" element={<EmprestimosPage />} />
          <Route path="/livros" element={<LivrosPage />} />
          <Route path="/alunos" element={<AlunosPage />} />
          <Route path="/relatorio" element={<RelatorioPage />} />
          <Route path="*" element={<main><h1>Página não encontrada</h1><Link to="/">Voltar ao início</Link></main>} />
        </Routes>
      </Content>
    </Layout>
  );
}

export default function App() {
  return <Router><Navigation /></Router>;
}
