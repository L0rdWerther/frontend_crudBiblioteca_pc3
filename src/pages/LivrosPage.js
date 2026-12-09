import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Space, message, Popconfirm, Card, Typography } from 'antd';
import LivroDAO from '../daos/LivroDAO';

export default function LivrosPage() {
  const [livros, setLivros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const carregar = async () => {
    setLoading(true);
    try {
      setLivros(await LivroDAO.listarTodos());
    } catch (e) {
      message.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, []);

  const abrirModal = (record = null) => {
    setEditingId(record ? record._id : null);
    form.setFieldsValue(record || { titulo: '', autor: '', isbn: '', categoria: '', quantidadeDisponivel: 1 });
    setModalVisible(true);
  };

  const salvar = async (values) => {
    try {
      if (editingId) {
        await LivroDAO.atualizar(editingId, values);
        message.success('Livro atualizado');
      } else {
        await LivroDAO.criar(values);
        message.success('Livro cadastrado');
      }
      setModalVisible(false);
      carregar();
    } catch (e) {
      message.error(e.message);
    }
  };

  const deletar = async (id) => {
    try {
      await LivroDAO.deletar(id);
      message.success('Livro removido');
      carregar();
    } catch (e) {
      message.error(e.message);
    }
  };

  const columns = [
    { title: 'Título', dataIndex: 'titulo', key: 'titulo' },
    { title: 'Autor', dataIndex: 'autor', key: 'autor' },
    { title: 'ISBN', dataIndex: 'isbn', key: 'isbn' },
    { title: 'Categoria', dataIndex: 'categoria', key: 'categoria' },
    { title: 'Exemplares no acervo', dataIndex: 'quantidadeDisponivel', key: 'quantidadeDisponivel' },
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
        <Typography.Title level={2}>Acervo de livros</Typography.Title>
        <Typography.Text type="secondary">Cadastre e mantenha os títulos disponíveis na biblioteca.</Typography.Text>
      </div>
      <Button type="primary" onClick={() => abrirModal()} style={{ marginBottom: 16 }}>
        Novo Livro
      </Button>
      <Card><Table dataSource={livros} columns={columns} rowKey="_id" loading={loading} /></Card>
      <Modal
        title={editingId ? 'Editar Livro' : 'Novo Livro'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={salvar}>
          <Form.Item name="titulo" label="Título" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="autor" label="Autor" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="isbn" label="ISBN" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="categoria" label="Categoria" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="quantidadeDisponivel" label="Total de exemplares no acervo" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
