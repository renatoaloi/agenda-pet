# AgendaPet

## Objetivo do Projeto

Agendamento de transporte de animais de estimação (pets), onde os clientes podem agendar o serviço e o lojista pode gerenciar o agendamento e a logística de coleta e entrega dos animais.

## Regras de Negócio

- Clientes podem se cadastrar e devem gerar um login e senha
- Os clientes podem cadastrar seus pets
- Os clientes podem agendar coleta dos seus pets
- Os clientes devem poder acompanhar seus agendamentos pelo dashboard
- Os clientes devem poder ver o status e as mensagens do agendamento
- Deve ser criado um usuário admin com senha 1234 do tipo lojista
- O lojista acessa o sistema como admin, troca a senha e pode criar outros usuários lojista
- Quando o usuário do tipo lojista logar no sistema ele deve ser redirecionado para o site admin
- No site admin o lojista deve ter um dashboard para acompanhar os agendamentos dos clientes
- O lojista pode também mudar o status do agendamento ou enviar uma mensagem para o cliente em caso de indisponibilidade
- O lojista deve ter filtros para listar os agendamentos por status
- O lojista deve poder também filtrar por agendamentos com mensagens não lidas

## Entidades

- Cliente: Nome, Email, CPF, Telefone e Endereço, Senha
- Tipo de Pet: Cachorro, Gato, Coelho, Outro
- Pet: Cliente, Nome, Peso, Idade, Tipo de Pet
- Lojista: Nome, Email, Senha
- Agendamento: Cliente, Data Atendimento, Status, Pago
- Mensagem: Agendamento, Texto, Respondido, Data/Hora
- Status do Agendamento: Descrição (Novo, Verificando, Aguardando Coleta, Em Rota, Bloqueado, Cancelado, Concluído)

## Requisitos Funcionais

- Não pode duplicar clientes com mesmo email ou CPF
- O cliente pode cadastrar mais de um pet
- Cliente pode enviar uma mensagem junto com a criação do agendamento
- O cliente deve logar em um portal e ver/interagir apenas com seus próprios agendamentos
- O lojista deve logar e ser redirecionado para o painel administrativo

## Requisitos Visuais
- Opcoes do menu lateral: Portal do cliente: Dashboard, Agenda, Pets, Mensagens; Painel Admin: Dashboard, Clientes, Agenda, Mensagens
- Tema visual: Design minimalista e acolhedor, inspirado em uma interface de calendário. O visual deve transmitir organização, cuidado e simplicidade, com estética artesanal que lembre tinta sobre papel ou giz em quadro negro. Use uma paleta suave e natural, com bastante espaço em branco, tipografia limpa e elementos visuais delicados. A interface deve destacar facilmente os horários disponíveis, serviços oferecidos, confirmação de agendamento e informações do pet. Inclua iconografia vetorial de animais, como cães, gatos, patinhas, ossinhos, coleiras e itens de banho e tosa, mantendo tudo em um estilo coeso, elegante e amigável. O resultado deve parecer moderno, funcional e confiável.

---
> **Instrucoes para a Inteligencia Artificial**
>
> Este documento contem os requisitos de negocio e visuais do projeto.
> As especificacoes tecnicas detalhadas estao nos arquivos de contexto do pacote. Comece pelo arquivo **`Prompt.txt`**.
