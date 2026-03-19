--
-- PostgreSQL database dump
--

\restrict NaksjgMFzWLNdCiGTfeS6rDNwVEpVLGW76cMOobU6e63gaVsmRs5bBIZt0uC7op

-- Dumped from database version 16.12
-- Dumped by pg_dump version 16.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: requestenum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.requestenum AS ENUM (
    'accepted',
    'pending',
    'refused'
);



--
-- Name: roleenum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.roleenum AS ENUM (
    'manager',
    'member'
);



--
-- Name: taskenum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.taskenum AS ENUM (
    'open',
    'cancelled',
    'validated'
);



SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity (
    activity_id bigint NOT NULL,
    event_id integer,
    activity_name text,
    activity_description text,
    activity_start date,
    activity_end date,
    activity_created_at date DEFAULT CURRENT_DATE,
    activity_modified_at date
);



--
-- Name: channel; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.channel (
    channel_id bigint NOT NULL,
    event_id integer,
    channel_name text,
    is_closed boolean,
    channel_created_at date DEFAULT CURRENT_DATE,
    channel_modified_at date
);



--
-- Name: channelrequest; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.channelrequest (
    requester_uuid text NOT NULL,
    receiver_uuid text NOT NULL,
    channel_id integer NOT NULL,
    user_role public.roleenum,
    request_status public.requestenum
);



--
-- Name: event; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event (
    event_id bigint NOT NULL,
    event_name text,
    event_date_start date,
    event_date_end date,
    event_place text,
    event_description text,
    is_cancelled boolean,
    is_published boolean,
    registration_date_start date,
    registration_date_end date,
    event_max_regist_number integer,
    event_created_at date DEFAULT CURRENT_DATE,
    event_modified_at date
);



--
-- Name: eventrequest; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.eventrequest (
    requester_uuid text NOT NULL,
    receiver_uuid text NOT NULL,
    event_id integer NOT NULL,
    user_role public.roleenum,
    request_status public.requestenum
);



--
-- Name: guest; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.guest (
    guest_uuid text NOT NULL,
    guest_email text,
    guest_name text,
    guest_surname text
);



--
-- Name: message; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.message (
    message_id bigint NOT NULL,
    channel_id integer,
    user_uuid text,
    message_created_at date DEFAULT CURRENT_DATE,
    message_modified_at date,
    message_content text
);



--
-- Name: participation; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.participation (
    participation_id bigint NOT NULL,
    registration_id integer,
    participation_rating integer,
    participation_comment text,
    participation_created_at date DEFAULT CURRENT_DATE,
    participation_modified_at date,
    CONSTRAINT participation_participation_rating_check CHECK (((participation_rating >= 0) AND (participation_rating <= 5)))
);



--
-- Name: registration; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registration (
    registration_id bigint NOT NULL,
    event_id integer,
    guest_uuid text,
    registration_doc_path text,
    registration_message text,
    registration_status public.requestenum,
    registration_modified_at date,
    registration_created_at date DEFAULT CURRENT_DATE
);



--
-- Name: task; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.task (
    task_id bigint NOT NULL,
    channel_id integer,
    task_name text,
    task_description text,
    task_status public.taskenum,
    task_deadline date,
    task_budget double precision,
    task_created_at date DEFAULT CURRENT_DATE,
    task_modified_at date
);



--
-- Name: tasksoftask; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tasksoftask (
    main_task integer NOT NULL,
    derivated_task integer NOT NULL,
    CONSTRAINT tasksoftask_check CHECK ((derivated_task > main_task))
);



--
-- Name: user; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."user" (
    user_uuid text NOT NULL,
    user_email text,
    user_pwd text NOT NULL,
    user_picture_path text,
    is_admin boolean,
    user_created_at date DEFAULT CURRENT_DATE,
    user_modified_at date,
    user_name text
);



--
-- Name: userchannel; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.userchannel (
    user_uuid text NOT NULL,
    channel_id integer NOT NULL,
    user_role public.roleenum
);



--
-- Name: userevent; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.userevent (
    user_uuid text NOT NULL,
    event_id integer NOT NULL,
    user_role public.roleenum
);



--
-- Name: usertask; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usertask (
    user_uuid text NOT NULL,
    task_id integer NOT NULL
);



--
-- Name: activity activity_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity
    ADD CONSTRAINT activity_pkey PRIMARY KEY (activity_id);


--
-- Name: channel channel_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channel
    ADD CONSTRAINT channel_pkey PRIMARY KEY (channel_id);


--
-- Name: channelrequest channelrequest_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channelrequest
    ADD CONSTRAINT channelrequest_pkey PRIMARY KEY (requester_uuid, receiver_uuid, channel_id);


--
-- Name: event event_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event
    ADD CONSTRAINT event_pkey PRIMARY KEY (event_id);


--
-- Name: eventrequest eventrequest_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eventrequest
    ADD CONSTRAINT eventrequest_pkey PRIMARY KEY (requester_uuid, receiver_uuid, event_id);


--
-- Name: guest guest_guest_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest
    ADD CONSTRAINT guest_guest_email_key UNIQUE (guest_email);


--
-- Name: guest guest_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.guest
    ADD CONSTRAINT guest_pkey PRIMARY KEY (guest_uuid);


--
-- Name: message message_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.message
    ADD CONSTRAINT message_pkey PRIMARY KEY (message_id);


--
-- Name: participation participation_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.participation
    ADD CONSTRAINT participation_pkey PRIMARY KEY (participation_id);


--
-- Name: registration registration_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration
    ADD CONSTRAINT registration_pkey PRIMARY KEY (registration_id);


--
-- Name: task task_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task
    ADD CONSTRAINT task_pkey PRIMARY KEY (task_id);


--
-- Name: tasksoftask tasksoftask_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasksoftask
    ADD CONSTRAINT tasksoftask_pkey PRIMARY KEY (main_task, derivated_task);


--
-- Name: userchannel userchannel_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.userchannel
    ADD CONSTRAINT userchannel_pkey PRIMARY KEY (user_uuid, channel_id);


--
-- Name: userevent userevent_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.userevent
    ADD CONSTRAINT userevent_pkey PRIMARY KEY (user_uuid, event_id);


--
-- Name: user users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_uuid);


--
-- Name: user users_user_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."user"
    ADD CONSTRAINT users_user_email_key UNIQUE (user_email);


--
-- Name: usertask usertask_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usertask
    ADD CONSTRAINT usertask_pkey PRIMARY KEY (user_uuid, task_id);


--
-- Name: activity activity_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity
    ADD CONSTRAINT activity_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.event(event_id);


--
-- Name: channel channel_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channel
    ADD CONSTRAINT channel_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.event(event_id);


--
-- Name: channelrequest channelrequest_channel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channelrequest
    ADD CONSTRAINT channelrequest_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channel(channel_id);


--
-- Name: channelrequest channelrequest_receiver_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channelrequest
    ADD CONSTRAINT channelrequest_receiver_uuid_fkey FOREIGN KEY (receiver_uuid) REFERENCES public."user"(user_uuid);


--
-- Name: channelrequest channelrequest_requester_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channelrequest
    ADD CONSTRAINT channelrequest_requester_uuid_fkey FOREIGN KEY (requester_uuid) REFERENCES public."user"(user_uuid);


--
-- Name: eventrequest eventrequest_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eventrequest
    ADD CONSTRAINT eventrequest_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.event(event_id);


--
-- Name: eventrequest eventrequest_receiver_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eventrequest
    ADD CONSTRAINT eventrequest_receiver_uuid_fkey FOREIGN KEY (receiver_uuid) REFERENCES public."user"(user_uuid);


--
-- Name: eventrequest eventrequest_requester_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.eventrequest
    ADD CONSTRAINT eventrequest_requester_uuid_fkey FOREIGN KEY (requester_uuid) REFERENCES public."user"(user_uuid);


--
-- Name: message message_channel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.message
    ADD CONSTRAINT message_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channel(channel_id);


--
-- Name: message message_user_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.message
    ADD CONSTRAINT message_user_uuid_fkey FOREIGN KEY (user_uuid) REFERENCES public."user"(user_uuid);


--
-- Name: participation participation_registration_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.participation
    ADD CONSTRAINT participation_registration_id_fkey FOREIGN KEY (registration_id) REFERENCES public.registration(registration_id);


--
-- Name: registration registration_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration
    ADD CONSTRAINT registration_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.event(event_id);


--
-- Name: registration registration_guest_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registration
    ADD CONSTRAINT registration_guest_uuid_fkey FOREIGN KEY (guest_uuid) REFERENCES public.guest(guest_uuid);


--
-- Name: task task_channel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task
    ADD CONSTRAINT task_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channel(channel_id);


--
-- Name: tasksoftask tasksoftask_derivated_task_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasksoftask
    ADD CONSTRAINT tasksoftask_derivated_task_fkey FOREIGN KEY (derivated_task) REFERENCES public.task(task_id);


--
-- Name: tasksoftask tasksoftask_main_task_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasksoftask
    ADD CONSTRAINT tasksoftask_main_task_fkey FOREIGN KEY (main_task) REFERENCES public.task(task_id);


--
-- Name: userchannel userchannel_channel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.userchannel
    ADD CONSTRAINT userchannel_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channel(channel_id);


--
-- Name: userchannel userchannel_user_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.userchannel
    ADD CONSTRAINT userchannel_user_uuid_fkey FOREIGN KEY (user_uuid) REFERENCES public."user"(user_uuid);


--
-- Name: userevent userevent_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.userevent
    ADD CONSTRAINT userevent_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.event(event_id);


--
-- Name: userevent userevent_user_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.userevent
    ADD CONSTRAINT userevent_user_uuid_fkey FOREIGN KEY (user_uuid) REFERENCES public."user"(user_uuid);


--
-- Name: usertask usertask_task_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usertask
    ADD CONSTRAINT usertask_task_id_fkey FOREIGN KEY (task_id) REFERENCES public.task(task_id);


--
-- Name: usertask usertask_user_uuid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usertask
    ADD CONSTRAINT usertask_user_uuid_fkey FOREIGN KEY (user_uuid) REFERENCES public."user"(user_uuid);


--
-- PostgreSQL database dump complete
--

\unrestrict NaksjgMFzWLNdCiGTfeS6rDNwVEpVLGW76cMOobU6e63gaVsmRs5bBIZt0uC7op

