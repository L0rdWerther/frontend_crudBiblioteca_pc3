import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Space, message, Popconfirm, Card, Typography } from 'antd';
import AlunoDAO from '../daos/AlunoDAO';

export default function AlunosPage() {
  const [alunos, setAlunos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const carregar = async () => {
    setLoading(true);
    try {
      setAlunos(await AlunoDAO.listarTodos());
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, []);

  const abrirModal = (record = null) => {
    setEditingId(record ? record._id : null);
    form.setFieldsValue(record || { nome: '', matricula: '', curso: '', email: '' });
    setModalVisible(true);
  };

  const salvar = async (values) => {
    try {
      if (editingId) {
        await AlunoDAO.atualizar(editingId, values);
        message.success('Aluno atualizado');
      } else {
        await AlunoDAO.criar(values);
        message.success('Aluno cadastrado');
      }
      setModalVisible(false);
      carregar();
    } catch (e) {
      message.error(e.message);
    }
  };

  const deletar = async (id) => {
    try {
      await AlunoDAO.deletar(id);
      message.success('Aluno removido');
      carregar();
    } catch (e) {
      message.error(e.message);
    }
  };

  const columns = [
    { title: 'Nome', dataIndex: 'nome', key: 'nome' },
    { title: 'Matrícula', dataIndex: 'matricula', key: 'matricula' },
    { title: 'Curso', dataIndex: 'curso', key: 'curso' },
    { title: 'E-mail', dataIndex: 'email', key: 'email' },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => abrirModal(record)}>Editar</Button>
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
        <Typography.Title level={2}>Alunos</Typography.Title>
        <Typography.Text type="secondary">Gerencie os alunos vinculados aos empréstimos da biblioteca.</Typography.Text>
      </div>
      <Button type="primary" onClick={() => abrirModal()} style={{ marginBottom: 16 }}>
        Novo Aluno
      </Button>
      <Card><Table dataSource={alunos} columns={columns} rowKey="_id" loading={loading} /></Card>
      <Modal
        title={editingId ? 'Editar Aluno' : 'Novo Aluno'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={salvar}>
          <Form.Item name="nome" label="Nome" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="matricula" label="Matrícula" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="curso" label="Curso" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="E-mail" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
