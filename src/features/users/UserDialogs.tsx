import { useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Alert, Button, Group, Modal, NativeSelect, Stack, Text, TextInput } from '@mantine/core';
import { schemaResolver, useForm, type FormErrors } from '@mantine/form';
import { ApiError } from '../../api/response';
import { createUser, deleteUser, updateUser } from './api';
import { type User, type UserInput, userInputSchema } from './contract';
import { statusOptions } from './presentation';
import classes from './UserDialogs.module.css';

export type UserDialog = { kind: 'create' } | { kind: 'edit' | 'delete'; user: User };

type UserChange =
  | { kind: 'create'; values: UserInput }
  | { kind: 'edit'; id: string; values: UserInput }
  | { kind: 'delete'; id: string };

const titles = { create: 'Novo usuário', edit: 'Editar usuário', delete: 'Excluir usuário' };

async function changeUser(change: UserChange) {
  switch (change.kind) {
    case 'create':
      await createUser(change.values);
      break;
    case 'edit':
      await updateUser(change.id, change.values);
      break;
    case 'delete':
      await deleteUser(change.id);
      break;
  }
}

interface UserEditorProps {
  user?: User;
  onSave: (values: UserInput) => Promise<void>;
  onCancel: () => void;
}

function UserEditor({ user, onSave, onCancel }: UserEditorProps) {
  const form = useForm<UserInput>({
    name: 'user-editor',
    mode: 'controlled',
    initialValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      status: user?.status ?? 'active',
    },
    validate: schemaResolver(userInputSchema, { sync: true }),
    onValuesChange: () => form.clearFieldError('root'),
  });

  function focusFirstError(errors: FormErrors) {
    const firstField = Object.keys(errors).find((field) => field !== 'root');
    if (firstField) {
      form.getInputNode(firstField)?.focus();
    }
  }

  async function submit(values: UserInput) {
    form.clearErrors();
    try {
      await onSave(values);
    } catch (error) {
      if (error instanceof ApiError) {
        const fields = Object.fromEntries(
          error.body.errors.flatMap((entry) =>
            Object.entries(entry).filter(([field]) => Object.hasOwn(values, field))
          )
        );
        form.setErrors({ root: error.message, ...fields });
        focusFirstError(fields);
      } else {
        form.setFieldError('root', 'Não foi possível salvar o usuário. Tente novamente.');
      }
    }
  }

  return (
    <form noValidate onSubmit={form.onSubmit(submit, focusFirstError)}>
      <Stack gap="md">
        {form.errors.root && (
          <Alert color="red" role="alert">
            {form.errors.root}
          </Alert>
        )}
        <TextInput
          label="Nome"
          autoComplete="off"
          required
          maxLength={100}
          data-autofocus
          readOnly={form.submitting}
          classNames={classes}
          {...form.getInputProps('name')}
        />
        <TextInput
          label="E-mail"
          type="email"
          autoComplete="off"
          required
          maxLength={254}
          readOnly={form.submitting}
          classNames={classes}
          {...form.getInputProps('email')}
        />
        <NativeSelect
          label="Situação"
          required
          data={statusOptions}
          disabled={form.submitting}
          classNames={classes}
          {...form.getInputProps('status')}
        />
        <Group justify="flex-end" mt="sm">
          <Button type="button" variant="default" onClick={onCancel} disabled={form.submitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={form.submitting}>
            {user ? 'Salvar alterações' : 'Cadastrar usuário'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

interface UserDialogsProps {
  dialog: UserDialog | null;
  onClose: () => void;
  onChanged: (kind: UserChange['kind']) => Promise<void>;
  onSuccessFocus: () => void;
}

export function UserDialogs({ dialog, onClose, onChanged, onSuccessFocus }: UserDialogsProps) {
  const saved = useRef(false);
  const mutation = useMutation({
    mutationFn: changeUser,
    onSuccess: async (_result, { kind }) => {
      await onChanged(kind);
      saved.current = true;
      onClose();
    },
  });

  function close() {
    if (!mutation.isPending) {
      mutation.reset();
      onClose();
    }
  }

  return (
    <Modal
      opened={dialog !== null}
      onClose={close}
      onExitTransitionEnd={() => {
        if (saved.current) {
          saved.current = false;
          onSuccessFocus();
        }
      }}
      title={dialog && titles[dialog.kind]}
      centered
      closeButtonProps={{ 'aria-label': 'Fechar', disabled: mutation.isPending }}
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={false}
    >
      {dialog?.kind === 'delete' && (
        <Stack>
          <Text size="sm">
            Excluir <strong>{dialog.user.name}</strong> da lista? Essa ação não pode ser desfeita.
          </Text>
          {mutation.isError && (
            <Alert color="red" role="alert">
              {mutation.error instanceof ApiError
                ? mutation.error.message
                : 'Não foi possível excluir o usuário. Tente novamente.'}
            </Alert>
          )}
          <Group justify="flex-end" mt="sm">
            <Button variant="default" data-autofocus onClick={close} disabled={mutation.isPending}>
              Cancelar
            </Button>
            <Button
              color="red"
              loading={mutation.isPending}
              onClick={() => mutation.mutate({ kind: 'delete', id: dialog.user.id })}
            >
              Excluir usuário
            </Button>
          </Group>
        </Stack>
      )}
      {dialog?.kind === 'edit' && (
        <UserEditor
          key={dialog.user.id}
          user={dialog.user}
          onCancel={close}
          onSave={(values) => mutation.mutateAsync({ kind: 'edit', id: dialog.user.id, values })}
        />
      )}
      {dialog?.kind === 'create' && (
        <UserEditor
          onCancel={close}
          onSave={(values) => mutation.mutateAsync({ kind: 'create', values })}
        />
      )}
    </Modal>
  );
}
