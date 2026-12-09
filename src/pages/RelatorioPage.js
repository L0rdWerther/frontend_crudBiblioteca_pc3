import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, message, Typography } from 'antd';
import dayjs from 'dayjs';
import EmprestimoDAO from '../daos/EmprestimoDAO';
import LivroDAO from '../daos/LivroDAO';
import AlunoDAO from '../daos/AlunoDAO';

export default function RelatorioPage() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [totais, setTotais] = useState({ livros: 0, alunos: 0, ativos: 0, atrasados: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const carregar = async () => {
      setLoading(true);
      try {
        const [emp, liv, alu] = await Promise.all([
          EmprestimoDAO.listarTodos(),
          LivroDAO.listarTodos(),
          AlunoDAO.listarTodos()
        ]);
        setEmprestimos(emp);
        setTotais({
          livros: liv.length,
          alunos: alu.length,
          ativos: emp.filter(e => e.status === 'ATIVO').length,
          atrasados: emp.filter(e => e.status === 'ATRASADO').length
        });
      } catch (e) {
        message.error(e.message);
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, []);

  const columns = [
    { title: 'Aluno', render: (_, r) => r.aluno?.nome },
    { title: 'Matrícula', render: (_, r) => r.aluno?.matricula },
    { title: 'Curso', render: (_, r) => r.aluno?.curso },
    { title: 'Qtd. Livros', render: (_, r) => r.livros?.length || 0 },
    { title: 'Títulos', render: (_, r) => r.livros?.map(l => l.titulo).join(', ') },
    { title: 'Devolução', render: (_, r) => dayjs(r.dataDevolucaoPrevista).format('DD/MM/YYYY') },
    {
      title: 'Situação',
      dataIndex: 'status',
      render: s => <Tag color={s === 'ATIVO' ? 'blue' : s === 'DEVOLVIDO' ? 'green' : 'red'}>{s}</Tag>
    }
  ];

  return (
    <div className="page">
      <div className="page-heading">
        <Typography.Title level={2}>Relatório geral</Typography.Title>
        <Typography.Text type="secondary">Indicadores do acervo e visão cruzada dos empréstimos.</Typography.Text>
      </div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={12} lg={6}><Card><Statistic title="Total de Livros" value={totais.livros} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Alunos Cadastrados" value={totais.alunos} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Empréstimos Ativos" value={totais.ativos} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Empréstimos Atrasados" value={totais.atrasados} /></Card></Col>
      </Row>
      <Card title="Relatório Cruzado: Empréstimos por Aluno e Acervo">
        <Table dataSource={emprestimos} columns={columns} rowKey="_id" loading={loading} />
      </Card>
    </div>
  );
}
