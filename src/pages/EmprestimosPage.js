import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Select, DatePicker, Tag, Space, message, Popconfirm, Card, Typography } from 'antd';
import dayjs from 'dayjs';
import EmprestimoDAO from '../daos/EmprestimoDAO';
import AlunoDAO from '../daos/AlunoDAO';
import LivroDAO from '../daos/LivroDAO';

export default function EmprestimosPage() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [livros, setLivros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const livrosSelecionados = Form.useWatch('livros', form) || [];

  const exemplaresDisponiveis = (livro) => {
    const emprestados = emprestimos
      .filter((emprestimo) => (
        emprestimo._id !== editingId
        && ['ATIVO', 'ATRASADO'].includes(emprestimo.status)
      ))
      .filter((emprestimo) => emprestimo.livros?.some((item) => item._id === livro._id))
      .length;
    return Math.max(0, livro.quantidadeDisponivel - emprestados);
  };

  const carregarTudo = async () => {
    setLoading(true);
    try {
      const [empData, aluData, livData] = await Promise.all([
        EmprestimoDAO.listarTodos(),
        AlunoDAO.listarTodos(),
        LivroDAO.listarTodos()
      ]);
      setEmprestimos(empData);
      setAlunos(aluData);
      setLivros(livData);
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarTudo();
    const interval = setInterval(carregarTudo, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const abrirModal = (record = null) => {
    setEditingId(record ? record._id : null);
    if (record) {
      form.setFieldsValue({
        aluno: record.aluno?._id,
        livros: record.livros?.map(l => l._id),
        dataDevolucaoPrevista: dayjs(record.dataDevolucaoPrevista)
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ dataDevolucaoPrevista: dayjs().add(7, 'day') });
    }
    setModalVisible(true);
  };

  const salvar = async (values) => {
    try {
      const payload = {
        ...values,
        dataDevolucaoPrevista: values.dataDevolucaoPrevista.toISOString()
      };
      if (editingId) {
        await EmprestimoDAO.atualizar(editingId, payload);
        message.success('Empréstimo atualizado');
      } else {
        await EmprestimoDAO.criar(payload);
        message.success('Empréstimo registrado');
      }
      setModalVisible(false);
      carregarTudo();
    } catch (e) {
      message.error(e.message);
    }
  };

  const deletar = async (id) => {
    try {
      await EmprestimoDAO.deletar(id);
      message.success('Empréstimo removido');
      carregarTudo();
    } catch (e) {
      message.error(e.message);
    }
  };

  const devolver = async (record) => {
    try {
      await EmprestimoDAO.atualizar(record._id, {
        aluno: record.aluno._id,
        livros: record.livros.map((livro) => livro._id),
        dataDevolucaoPrevista: record.dataDevolucaoPrevista,
        status: 'DEVOLVIDO'
      });
      message.success('Devolução registrada');
      carregarTudo();
    } catch (e) {
      message.error(e.message);
    }
  };

  const columns = [
    { title: 'Aluno', render: (_, r) => r.aluno?.nome || 'N/A' },
    {
      title: 'Livros Emprestados',
      render: (_, r) => r.livros?.map(l => <Tag key={l._id}>{l.titulo}</Tag>)
    },
    {
      title: 'Devolução Prevista',
      render: (_, r) => dayjs(r.dataDevolucaoPrevista).format('DD/MM/YYYY')
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status) => (
        <Tag color={status === 'ATIVO' ? 'blue' : status === 'DEVOLVIDO' ? 'green' : 'red'}>
          {status}
        </Tag>
      )
    },
    {
      title: 'Ações',
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => abrirModal(record)}>Editar</Button>
          {['ATIVO', 'ATRASADO'].includes(record.status) && (
            <Popconfirm title="Registrar devolução deste empréstimo?" onConfirm={() => devolver(record)}>
              <Button size="small">Devolver</Button>
            </Popconfirm>
          )}
          <Popconfirm title="Confirmar exclusão?" onConfirm={() => deletar(record._id)}>
            <Button size="small" danger>Excluir</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="page">
      <div className="page-heading">
        <Typography.Title level={2}>Empréstimos</Typography.Title>
        <Typography.Text type="secondary">Relacione cada empréstimo a um aluno e a um ou mais livros.</Typography.Text>
      </div>
      <Button type="primary" onClick={() => abrirModal()} style={{ marginBottom: 16 }}>
        Novo Empréstimo
      </Button>
      <Card><Table dataSource={emprestimos} columns={columns} rowKey="_id" loading={loading} /></Card>
      <Modal
        title={editingId ? 'Editar Empréstimo' : 'Novo Empréstimo'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={salvar}>
          <Form.Item name="aluno" label="Aluno" rules={[{ required: true }]}>
            <Select placeholder="Selecione o aluno">
              {alunos.map(a => <Select.Option key={a._id} value={a._id}>{a.nome} ({a.matricula})</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item
            name="livros"
            label="Livros"
            rules={[{ required: true, message: 'Selecione pelo menos um livro.' }]}
          >
            <Select mode="multiple" placeholder="Selecione os livros" maxTagCount="responsive">
              {livros.map((livro) => {
                const disponiveis = exemplaresDisponiveis(livro);
                const selecionado = livrosSelecionados.includes(livro._id);
                return (
                  <Select.Option
                    key={livro._id}
                    value={livro._id}
                    disabled={disponiveis === 0 && !selecionado}
                  >
                    {livro.titulo} (disponíveis: {disponiveis})
                  </Select.Option>
                );
              })}
            </Select>
          </Form.Item>
          <Form.Item name="dataDevolucaoPrevista" label="Data Prevista de Devolução" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
