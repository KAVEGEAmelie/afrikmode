--
-- PostgreSQL database dump
--

\restrict 6eech6EwhxW6NeVqm1NljqmxOeIz1oajRugjZpNWKjpEw8Rp3VnoeopicDG7OTP

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: api_keys; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.api_keys (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    key character varying(255) NOT NULL,
    permissions json DEFAULT '[]'::json,
    user_id uuid,
    is_active boolean DEFAULT true,
    last_used_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.api_keys OWNER TO postgres;

--
-- Name: api_keys_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.api_keys_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.api_keys_id_seq OWNER TO postgres;

--
-- Name: api_keys_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.api_keys_id_seq OWNED BY public.api_keys.id;


--
-- Name: banners; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.banners (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    title character varying(255),
    subtitle text,
    button_text text,
    button_link character varying(500),
    image_url character varying(500) NOT NULL,
    mobile_image_url character varying(500),
    tablet_image_url character varying(500),
    "position" text DEFAULT 'hero'::text NOT NULL,
    sort_order integer DEFAULT 0,
    target_audience json,
    display_rules json,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    display_schedule json,
    is_active boolean DEFAULT true,
    click_count integer DEFAULT 0,
    view_count integer DEFAULT 0,
    ctr numeric(5,2) DEFAULT '0'::numeric,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT banners_position_check CHECK (("position" = ANY (ARRAY['hero'::text, 'top'::text, 'middle'::text, 'bottom'::text, 'sidebar'::text, 'footer'::text])))
);


ALTER TABLE public.banners OWNER TO postgres;

--
-- Name: COLUMN banners.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.name IS 'Nom de la bannière';


--
-- Name: COLUMN banners.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.description IS 'Description';


--
-- Name: COLUMN banners.title; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.title IS 'Titre affiché';


--
-- Name: COLUMN banners.subtitle; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.subtitle IS 'Sous-titre';


--
-- Name: COLUMN banners.button_text; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.button_text IS 'Texte du bouton CTA';


--
-- Name: COLUMN banners.button_link; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.button_link IS 'Lien du bouton';


--
-- Name: COLUMN banners.image_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.image_url IS 'URL de l''image';


--
-- Name: COLUMN banners.mobile_image_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.mobile_image_url IS 'Image pour mobile';


--
-- Name: COLUMN banners.tablet_image_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.tablet_image_url IS 'Image pour tablette';


--
-- Name: COLUMN banners.target_audience; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.target_audience IS 'Audience cible (JSON: roles, segments, etc.)';


--
-- Name: COLUMN banners.display_rules; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.display_rules IS 'Règles d''affichage (JSON)';


--
-- Name: COLUMN banners.display_schedule; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.display_schedule IS 'Horaires d''affichage (JSON)';


--
-- Name: COLUMN banners.ctr; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.banners.ctr IS 'Click-through rate';


--
-- Name: blog_posts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.blog_posts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    excerpt text,
    content text NOT NULL,
    content_text text,
    featured_image character varying(500),
    images json,
    author_id uuid NOT NULL,
    category character varying(100),
    tags json,
    meta_title character varying(255),
    meta_description text,
    meta_keywords json,
    status text DEFAULT 'draft'::text,
    published_at timestamp with time zone,
    scheduled_at timestamp with time zone,
    views_count integer DEFAULT 0,
    likes_count integer DEFAULT 0,
    comments_count integer DEFAULT 0,
    shares_count integer DEFAULT 0,
    is_featured boolean DEFAULT false,
    allow_comments boolean DEFAULT true,
    reading_time_minutes integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    CONSTRAINT blog_posts_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text, 'deleted'::text])))
);


ALTER TABLE public.blog_posts OWNER TO postgres;

--
-- Name: COLUMN blog_posts.excerpt; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.excerpt IS 'Extrait/description courte';


--
-- Name: COLUMN blog_posts.content; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.content IS 'Contenu complet (HTML/Markdown)';


--
-- Name: COLUMN blog_posts.content_text; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.content_text IS 'Version texte pure (pour recherche)';


--
-- Name: COLUMN blog_posts.featured_image; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.featured_image IS 'Image mise en avant';


--
-- Name: COLUMN blog_posts.images; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.images IS 'Images additionnelles (JSON array)';


--
-- Name: COLUMN blog_posts.category; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.category IS 'Catégorie principale';


--
-- Name: COLUMN blog_posts.tags; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.tags IS 'Tags (JSON array)';


--
-- Name: COLUMN blog_posts.meta_title; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.meta_title IS 'Titre SEO';


--
-- Name: COLUMN blog_posts.meta_description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.meta_description IS 'Description SEO';


--
-- Name: COLUMN blog_posts.meta_keywords; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.meta_keywords IS 'Mots-clés SEO (JSON array)';


--
-- Name: COLUMN blog_posts.scheduled_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.scheduled_at IS 'Date de publication programmée';


--
-- Name: COLUMN blog_posts.reading_time_minutes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.blog_posts.reading_time_minutes IS 'Temps de lecture estimé';


--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cart_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    selected_color character varying(255),
    selected_size character varying(255)
);


ALTER TABLE public.cart_items OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(200) NOT NULL,
    slug character varying(200) NOT NULL,
    description text,
    image_url character varying(255),
    icon character varying(255),
    parent_id uuid,
    level integer DEFAULT 0,
    path character varying(255),
    sort_order integer DEFAULT 0,
    is_active boolean DEFAULT true,
    featured boolean DEFAULT false,
    show_in_menu boolean DEFAULT true,
    meta_title character varying(255),
    meta_description text,
    meta_keywords json,
    translations json,
    products_count integer DEFAULT 0,
    views_count integer DEFAULT 0,
    store_id uuid,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    deleted_by uuid
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: content_flags; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.content_flags (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    content_type text NOT NULL,
    content_id uuid NOT NULL,
    content_reference character varying(255),
    reported_by uuid NOT NULL,
    reason text NOT NULL,
    description text NOT NULL,
    evidence json,
    status text DEFAULT 'pending'::text,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    review_notes text,
    resolution_action text,
    priority text DEFAULT 'medium'::text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT content_flags_content_type_check CHECK ((content_type = ANY (ARRAY['product'::text, 'review'::text, 'store'::text, 'user'::text, 'comment'::text, 'message'::text, 'other'::text]))),
    CONSTRAINT content_flags_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'urgent'::text]))),
    CONSTRAINT content_flags_reason_check CHECK ((reason = ANY (ARRAY['spam'::text, 'inappropriate'::text, 'fraud'::text, 'copyright'::text, 'misinformation'::text, 'harassment'::text, 'fake'::text, 'other'::text]))),
    CONSTRAINT content_flags_resolution_action_check CHECK ((resolution_action = ANY (ARRAY['no_action'::text, 'content_removed'::text, 'content_edited'::text, 'user_warned'::text, 'user_suspended'::text, 'user_banned'::text, 'other'::text]))),
    CONSTRAINT content_flags_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'under_review'::text, 'resolved'::text, 'dismissed'::text, 'escalated'::text])))
);


ALTER TABLE public.content_flags OWNER TO postgres;

--
-- Name: COLUMN content_flags.content_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.content_flags.content_id IS 'ID du contenu signalé';


--
-- Name: COLUMN content_flags.content_reference; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.content_flags.content_reference IS 'Référence additionnelle (slug, etc.)';


--
-- Name: COLUMN content_flags.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.content_flags.description IS 'Description détaillée du signalement';


--
-- Name: COLUMN content_flags.evidence; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.content_flags.evidence IS 'Preuves (screenshots, liens, etc.)';


--
-- Name: COLUMN content_flags.reviewed_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.content_flags.reviewed_by IS 'Admin qui a traité';


--
-- Name: COLUMN content_flags.review_notes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.content_flags.review_notes IS 'Notes de l''admin';


--
-- Name: conversation_typing; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conversation_typing (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    conversation_id uuid NOT NULL,
    user_id uuid NOT NULL,
    last_typing_at timestamp with time zone NOT NULL
);


ALTER TABLE public.conversation_typing OWNER TO postgres;

--
-- Name: conversations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conversations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    customer_id uuid NOT NULL,
    vendor_id uuid NOT NULL,
    product_id uuid,
    status text DEFAULT 'active'::text,
    priority character varying(20) DEFAULT 'normal'::character varying,
    tags json DEFAULT '[]'::json,
    customer_unread_count integer DEFAULT 0,
    vendor_unread_count integer DEFAULT 0,
    last_message_at timestamp with time zone,
    last_message_preview text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT conversations_status_check CHECK ((status = ANY (ARRAY['active'::text, 'closed'::text, 'archived'::text])))
);


ALTER TABLE public.conversations OWNER TO postgres;

--
-- Name: COLUMN conversations.priority; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.conversations.priority IS 'low, normal, high, urgent';


--
-- Name: coupon_usage; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.coupon_usage (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    coupon_id uuid NOT NULL,
    user_id uuid NOT NULL,
    order_id uuid NOT NULL,
    discount_amount numeric(10,2) NOT NULL,
    order_total numeric(10,2) NOT NULL,
    final_total numeric(10,2) NOT NULL,
    coupon_type character varying(50) NOT NULL,
    coupon_value numeric(10,2) NOT NULL,
    applied_to_items json DEFAULT '[]'::json,
    tenant_id uuid NOT NULL,
    used_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.coupon_usage OWNER TO postgres;

--
-- Name: coupons; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.coupons (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    type text NOT NULL,
    value numeric(10,2) DEFAULT '0'::numeric,
    max_discount_amount numeric(10,2),
    min_order_amount numeric(10,2) DEFAULT '0'::numeric,
    usage_limit integer,
    usage_limit_per_user integer DEFAULT 1,
    used_count integer DEFAULT 0,
    start_date timestamp with time zone NOT NULL,
    end_date timestamp with time zone NOT NULL,
    is_active boolean DEFAULT true,
    exclude_sale_items boolean DEFAULT false,
    first_order_only boolean DEFAULT false,
    allowed_user_roles json DEFAULT '["user"]'::json,
    included_product_ids json DEFAULT '[]'::json,
    excluded_product_ids json DEFAULT '[]'::json,
    included_category_ids json DEFAULT '[]'::json,
    excluded_category_ids json DEFAULT '[]'::json,
    buy_x_quantity integer,
    get_y_quantity integer,
    get_y_product_id uuid,
    shipping_zone_ids json DEFAULT '[]'::json,
    created_by uuid NOT NULL,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT coupons_type_check CHECK ((type = ANY (ARRAY['percentage'::text, 'fixed_amount'::text, 'free_shipping'::text, 'buy_x_get_y'::text, 'category_discount'::text])))
);


ALTER TABLE public.coupons OWNER TO postgres;

--
-- Name: customer_segments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.customer_segments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    type character varying(255) NOT NULL,
    criteria json NOT NULL,
    is_active boolean DEFAULT true,
    customer_count integer DEFAULT 0,
    last_calculated_at timestamp with time zone,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.customer_segments OWNER TO postgres;

--
-- Name: COLUMN customer_segments.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.name IS 'Nom du segment';


--
-- Name: COLUMN customer_segments.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.description IS 'Description du segment';


--
-- Name: COLUMN customer_segments.type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.type IS 'new_customers, loyal_customers, inactive_customers, high_value, etc.';


--
-- Name: COLUMN customer_segments.criteria; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.criteria IS 'Critères de segmentation (JSON)';


--
-- Name: COLUMN customer_segments.is_active; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.is_active IS 'Segment actif';


--
-- Name: COLUMN customer_segments.customer_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.customer_count IS 'Nombre de clients dans ce segment';


--
-- Name: COLUMN customer_segments.last_calculated_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.last_calculated_at IS 'Dernière mise à jour du segment';


--
-- Name: COLUMN customer_segments.created_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.customer_segments.created_by IS 'Créateur du segment';


--
-- Name: deep_link_clicks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deep_link_clicks (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    deep_link_id uuid,
    user_id uuid,
    ip_address character varying(45),
    user_agent text,
    platform character varying(30),
    device_type character varying(30),
    browser character varying(50),
    os character varying(50),
    country_code character varying(2),
    city character varying(100),
    referer_url text,
    conversion boolean DEFAULT false,
    clicked_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.deep_link_clicks OWNER TO postgres;

--
-- Name: deep_links; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deep_links (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    short_code character varying(12) NOT NULL,
    type character varying(30) NOT NULL,
    target_id uuid NOT NULL,
    created_by uuid,
    original_url text NOT NULL,
    web_fallback_url text,
    ios_fallback_url text,
    android_fallback_url text,
    utm_params json,
    metadata json,
    expires_at timestamp with time zone,
    is_active boolean DEFAULT true,
    click_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.deep_links OWNER TO postgres;

--
-- Name: device_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.device_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    token text NOT NULL,
    token_type character varying(50) NOT NULL,
    device_id character varying(255) NOT NULL,
    platform character varying(20) NOT NULL,
    app_version character varying(20),
    device_model character varying(100),
    os_version character varying(50),
    language character varying(5) DEFAULT 'fr'::character varying,
    notifications_enabled boolean DEFAULT true,
    notification_preferences json DEFAULT '{}'::json,
    last_active_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    timezone character varying(50) DEFAULT 'Africa/Lome'::character varying,
    location_data json DEFAULT '{}'::json,
    is_active boolean DEFAULT true,
    failed_attempts integer DEFAULT 0,
    last_notification_sent timestamp with time zone,
    tenant_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.device_tokens OWNER TO postgres;

--
-- Name: email_analytics; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_analytics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    campaign_id uuid,
    user_id uuid,
    email character varying(255) NOT NULL,
    event_type character varying(255) NOT NULL,
    event_timestamp timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    link_url character varying(255),
    user_agent character varying(255),
    ip_address character varying(255),
    metadata json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.email_analytics OWNER TO postgres;

--
-- Name: COLUMN email_analytics.campaign_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.campaign_id IS 'Campagne associée';


--
-- Name: COLUMN email_analytics.user_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.user_id IS 'Utilisateur concerné';


--
-- Name: COLUMN email_analytics.email; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.email IS 'Adresse email du destinataire';


--
-- Name: COLUMN email_analytics.event_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.event_type IS 'sent, delivered, opened, clicked, bounced, unsubscribed, complained';


--
-- Name: COLUMN email_analytics.event_timestamp; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.event_timestamp IS 'Moment de l''événement';


--
-- Name: COLUMN email_analytics.link_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.link_url IS 'URL cliquée (pour les clics)';


--
-- Name: COLUMN email_analytics.user_agent; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.user_agent IS 'User agent du client';


--
-- Name: COLUMN email_analytics.ip_address; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.ip_address IS 'Adresse IP';


--
-- Name: COLUMN email_analytics.metadata; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_analytics.metadata IS 'Métadonnées additionnelles';


--
-- Name: email_campaigns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_campaigns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    subject character varying(255) NOT NULL,
    content_html text NOT NULL,
    content_text text,
    template_id character varying(255),
    status character varying(255) DEFAULT 'draft'::character varying,
    type character varying(255) NOT NULL,
    target_segments json,
    target_users json,
    scheduled_at timestamp with time zone,
    sent_at timestamp with time zone,
    total_recipients integer DEFAULT 0,
    sent_count integer DEFAULT 0,
    delivered_count integer DEFAULT 0,
    opened_count integer DEFAULT 0,
    clicked_count integer DEFAULT 0,
    bounced_count integer DEFAULT 0,
    unsubscribed_count integer DEFAULT 0,
    analytics_data json,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.email_campaigns OWNER TO postgres;

--
-- Name: COLUMN email_campaigns.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.name IS 'Nom de la campagne';


--
-- Name: COLUMN email_campaigns.subject; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.subject IS 'Sujet de l''email';


--
-- Name: COLUMN email_campaigns.content_html; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.content_html IS 'Contenu HTML de l''email';


--
-- Name: COLUMN email_campaigns.content_text; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.content_text IS 'Version texte de l''email';


--
-- Name: COLUMN email_campaigns.template_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.template_id IS 'ID du template utilisé';


--
-- Name: COLUMN email_campaigns.status; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.status IS 'draft, scheduled, sending, sent, paused';


--
-- Name: COLUMN email_campaigns.type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.type IS 'newsletter, promotion, announcement, transactional';


--
-- Name: COLUMN email_campaigns.target_segments; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.target_segments IS 'IDs des segments ciblés (JSON array)';


--
-- Name: COLUMN email_campaigns.target_users; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.target_users IS 'IDs des utilisateurs spécifiques ciblés (JSON array)';


--
-- Name: COLUMN email_campaigns.scheduled_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.scheduled_at IS 'Date d''envoi programmée';


--
-- Name: COLUMN email_campaigns.sent_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.sent_at IS 'Date d''envoi réelle';


--
-- Name: COLUMN email_campaigns.total_recipients; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.total_recipients IS 'Nombre total de destinataires';


--
-- Name: COLUMN email_campaigns.sent_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.sent_count IS 'Nombre d''emails envoyés';


--
-- Name: COLUMN email_campaigns.delivered_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.delivered_count IS 'Nombre d''emails livrés';


--
-- Name: COLUMN email_campaigns.opened_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.opened_count IS 'Nombre d''ouvertures';


--
-- Name: COLUMN email_campaigns.clicked_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.clicked_count IS 'Nombre de clics';


--
-- Name: COLUMN email_campaigns.bounced_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.bounced_count IS 'Nombre de bounces';


--
-- Name: COLUMN email_campaigns.unsubscribed_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.unsubscribed_count IS 'Nombre de désabonnements';


--
-- Name: COLUMN email_campaigns.analytics_data; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.analytics_data IS 'Données d''analytics détaillées';


--
-- Name: COLUMN email_campaigns.created_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_campaigns.created_by IS 'Créateur de la campagne';


--
-- Name: email_otp_codes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_otp_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    code character varying(10) NOT NULL,
    type character varying(50) NOT NULL,
    is_used boolean DEFAULT false,
    is_expired boolean DEFAULT false,
    expires_at timestamp with time zone NOT NULL,
    used_at timestamp with time zone,
    ip_address character varying(45),
    user_agent character varying(255),
    attempts integer DEFAULT 0,
    last_attempt_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.email_otp_codes OWNER TO postgres;

--
-- Name: email_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    category character varying(255) NOT NULL,
    html_content text NOT NULL,
    text_content text,
    variables json,
    preview_image character varying(255),
    is_default boolean DEFAULT false,
    is_active boolean DEFAULT true,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.email_templates OWNER TO postgres;

--
-- Name: COLUMN email_templates.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.name IS 'Nom du template';


--
-- Name: COLUMN email_templates.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.description IS 'Description du template';


--
-- Name: COLUMN email_templates.category; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.category IS 'newsletter, promotion, transactional, welcome';


--
-- Name: COLUMN email_templates.html_content; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.html_content IS 'Contenu HTML du template';


--
-- Name: COLUMN email_templates.text_content; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.text_content IS 'Version texte du template';


--
-- Name: COLUMN email_templates.variables; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.variables IS 'Variables disponibles dans le template';


--
-- Name: COLUMN email_templates.preview_image; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.preview_image IS 'URL de l''image de prévisualisation';


--
-- Name: COLUMN email_templates.is_default; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.is_default IS 'Template par défaut pour sa catégorie';


--
-- Name: COLUMN email_templates.is_active; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.is_active IS 'Template actif';


--
-- Name: COLUMN email_templates.created_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.email_templates.created_by IS 'Créateur du template';


--
-- Name: exchange_rates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.exchange_rates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    from_currency character varying(5) NOT NULL,
    to_currency character varying(5) NOT NULL,
    rate numeric(15,8) NOT NULL,
    inverse_rate numeric(15,8) NOT NULL,
    source character varying(100) NOT NULL,
    fetched_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    expires_at timestamp with time zone NOT NULL,
    is_active boolean DEFAULT true,
    metadata json DEFAULT '{}'::json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.exchange_rates OWNER TO postgres;

--
-- Name: featured_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.featured_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_type text NOT NULL,
    item_id uuid NOT NULL,
    item_reference character varying(255),
    title character varying(255),
    description text,
    image_url character varying(500),
    link_url character varying(500),
    section character varying(100),
    "position" integer DEFAULT 0,
    sort_order integer DEFAULT 0,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    is_active boolean DEFAULT true,
    click_count integer DEFAULT 0,
    view_count integer DEFAULT 0,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT featured_items_item_type_check CHECK ((item_type = ANY (ARRAY['product'::text, 'category'::text, 'store'::text, 'collection'::text, 'banner'::text, 'other'::text])))
);


ALTER TABLE public.featured_items OWNER TO postgres;

--
-- Name: COLUMN featured_items.item_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.item_id IS 'ID de l''item mis en avant';


--
-- Name: COLUMN featured_items.item_reference; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.item_reference IS 'Référence additionnelle (slug, etc.)';


--
-- Name: COLUMN featured_items.title; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.title IS 'Titre personnalisé (si différent de l''item)';


--
-- Name: COLUMN featured_items.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.description IS 'Description personnalisée';


--
-- Name: COLUMN featured_items.image_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.image_url IS 'Image personnalisée';


--
-- Name: COLUMN featured_items.link_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.link_url IS 'Lien personnalisé';


--
-- Name: COLUMN featured_items.section; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.section IS 'Section: homepage, category_page, etc.';


--
-- Name: COLUMN featured_items."position"; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items."position" IS 'Position dans la section';


--
-- Name: COLUMN featured_items.start_date; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.start_date IS 'Date de début d''affichage';


--
-- Name: COLUMN featured_items.end_date; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.end_date IS 'Date de fin d''affichage';


--
-- Name: COLUMN featured_items.click_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.click_count IS 'Nombre de clics';


--
-- Name: COLUMN featured_items.view_count; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.featured_items.view_count IS 'Nombre de vues';


--
-- Name: knex_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.knex_migrations (
    id integer NOT NULL,
    name character varying(255),
    batch integer,
    migration_time timestamp with time zone
);


ALTER TABLE public.knex_migrations OWNER TO postgres;

--
-- Name: knex_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.knex_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.knex_migrations_id_seq OWNER TO postgres;

--
-- Name: knex_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.knex_migrations_id_seq OWNED BY public.knex_migrations.id;


--
-- Name: knex_migrations_lock; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.knex_migrations_lock (
    index integer NOT NULL,
    is_locked integer
);


ALTER TABLE public.knex_migrations_lock OWNER TO postgres;

--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.knex_migrations_lock_index_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.knex_migrations_lock_index_seq OWNER TO postgres;

--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.knex_migrations_lock_index_seq OWNED BY public.knex_migrations_lock.index;


--
-- Name: knowledge_base_articles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.knowledge_base_articles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title character varying(300) NOT NULL,
    slug character varying(350) NOT NULL,
    category character varying(100) DEFAULT 'general'::character varying NOT NULL,
    excerpt text,
    content text NOT NULL,
    tags json,
    is_published boolean DEFAULT false NOT NULL,
    views_count integer DEFAULT 0 NOT NULL,
    helpful_count integer DEFAULT 0 NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.knowledge_base_articles OWNER TO postgres;

--
-- Name: loyalty_memberships; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loyalty_memberships (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    program_id uuid NOT NULL,
    current_tier_id uuid,
    total_points integer DEFAULT 0,
    available_points integer DEFAULT 0,
    used_points integer DEFAULT 0,
    expired_points integer DEFAULT 0,
    total_spent numeric(12,2) DEFAULT '0'::numeric,
    total_orders integer DEFAULT 0,
    total_rewards_redeemed integer DEFAULT 0,
    tier_upgraded_at timestamp with time zone,
    tier_expires_at timestamp with time zone,
    status text DEFAULT 'active'::text,
    joined_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT loyalty_memberships_status_check CHECK ((status = ANY (ARRAY['active'::text, 'inactive'::text, 'suspended'::text, 'expired'::text])))
);


ALTER TABLE public.loyalty_memberships OWNER TO postgres;

--
-- Name: COLUMN loyalty_memberships.total_points; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.total_points IS 'Total des points accumulés';


--
-- Name: COLUMN loyalty_memberships.available_points; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.available_points IS 'Points disponibles (non utilisés)';


--
-- Name: COLUMN loyalty_memberships.used_points; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.used_points IS 'Points utilisés';


--
-- Name: COLUMN loyalty_memberships.expired_points; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.expired_points IS 'Points expirés';


--
-- Name: COLUMN loyalty_memberships.total_spent; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.total_spent IS 'Total dépensé dans le programme';


--
-- Name: COLUMN loyalty_memberships.total_orders; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.total_orders IS 'Nombre de commandes';


--
-- Name: COLUMN loyalty_memberships.total_rewards_redeemed; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.total_rewards_redeemed IS 'Nombre de récompenses échangées';


--
-- Name: COLUMN loyalty_memberships.tier_upgraded_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.tier_upgraded_at IS 'Date de dernière montée de palier';


--
-- Name: COLUMN loyalty_memberships.tier_expires_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_memberships.tier_expires_at IS 'Date d''expiration du palier (si applicable)';


--
-- Name: loyalty_programs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loyalty_programs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    slug character varying(255) NOT NULL,
    type text DEFAULT 'points'::text NOT NULL,
    points_per_currency numeric(10,2) DEFAULT '1'::numeric,
    currency_per_point numeric(10,2) DEFAULT 0.01,
    is_active boolean DEFAULT true,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    settings json,
    min_points_to_redeem integer DEFAULT 100,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT loyalty_programs_type_check CHECK ((type = ANY (ARRAY['points'::text, 'tiers'::text, 'hybrid'::text])))
);


ALTER TABLE public.loyalty_programs OWNER TO postgres;

--
-- Name: COLUMN loyalty_programs.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_programs.name IS 'Nom du programme';


--
-- Name: COLUMN loyalty_programs.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_programs.description IS 'Description du programme';


--
-- Name: COLUMN loyalty_programs.slug; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_programs.slug IS 'Slug unique';


--
-- Name: COLUMN loyalty_programs.points_per_currency; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_programs.points_per_currency IS 'Points gagnés par unité de devise dépensée';


--
-- Name: COLUMN loyalty_programs.currency_per_point; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_programs.currency_per_point IS 'Valeur d''un point en devise';


--
-- Name: COLUMN loyalty_programs.settings; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_programs.settings IS 'Paramètres additionnels (JSON)';


--
-- Name: COLUMN loyalty_programs.min_points_to_redeem; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_programs.min_points_to_redeem IS 'Points minimum pour échanger';


--
-- Name: loyalty_rewards; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loyalty_rewards (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    program_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    type character varying(50) NOT NULL,
    points_cost integer NOT NULL,
    cash_value numeric(10,2),
    discount_percentage numeric(5,2),
    discount_amount numeric(10,2),
    product_id uuid,
    reward_data json,
    stock_quantity integer,
    usage_limit_per_user integer,
    valid_from timestamp with time zone,
    valid_until timestamp with time zone,
    is_active boolean DEFAULT true,
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.loyalty_rewards OWNER TO postgres;

--
-- Name: COLUMN loyalty_rewards.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.name IS 'Nom de la récompense';


--
-- Name: COLUMN loyalty_rewards.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.description IS 'Description';


--
-- Name: COLUMN loyalty_rewards.type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.type IS 'discount, free_shipping, product, cashback, other';


--
-- Name: COLUMN loyalty_rewards.points_cost; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.points_cost IS 'Coût en points';


--
-- Name: COLUMN loyalty_rewards.cash_value; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.cash_value IS 'Valeur équivalente en devise';


--
-- Name: COLUMN loyalty_rewards.discount_percentage; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.discount_percentage IS 'Pourcentage de réduction (si type=discount)';


--
-- Name: COLUMN loyalty_rewards.discount_amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.discount_amount IS 'Montant de réduction fixe';


--
-- Name: COLUMN loyalty_rewards.product_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.product_id IS 'Produit offert (si type=product)';


--
-- Name: COLUMN loyalty_rewards.reward_data; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.reward_data IS 'Données additionnelles selon le type (JSON)';


--
-- Name: COLUMN loyalty_rewards.stock_quantity; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.stock_quantity IS 'Stock disponible (null = illimité)';


--
-- Name: COLUMN loyalty_rewards.usage_limit_per_user; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_rewards.usage_limit_per_user IS 'Limite d''utilisation par utilisateur';


--
-- Name: loyalty_tiers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loyalty_tiers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    program_id uuid NOT NULL,
    name character varying(100) NOT NULL,
    slug character varying(100) NOT NULL,
    description text,
    level integer NOT NULL,
    min_points integer DEFAULT 0 NOT NULL,
    min_spent numeric(12,2) DEFAULT '0'::numeric,
    min_orders integer DEFAULT 0,
    discount_percentage numeric(5,2) DEFAULT '0'::numeric,
    points_multiplier numeric(5,2) DEFAULT '1'::numeric,
    benefits json,
    color character varying(50),
    icon character varying(100),
    is_active boolean DEFAULT true,
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.loyalty_tiers OWNER TO postgres;

--
-- Name: COLUMN loyalty_tiers.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.name IS 'Nom: Bronze, Silver, Gold, Platinum';


--
-- Name: COLUMN loyalty_tiers.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.description IS 'Description du palier';


--
-- Name: COLUMN loyalty_tiers.level; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.level IS 'Niveau (1, 2, 3, etc.)';


--
-- Name: COLUMN loyalty_tiers.min_points; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.min_points IS 'Points minimum requis';


--
-- Name: COLUMN loyalty_tiers.min_spent; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.min_spent IS 'Montant minimum dépensé';


--
-- Name: COLUMN loyalty_tiers.min_orders; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.min_orders IS 'Nombre minimum de commandes';


--
-- Name: COLUMN loyalty_tiers.discount_percentage; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.discount_percentage IS 'Pourcentage de réduction';


--
-- Name: COLUMN loyalty_tiers.points_multiplier; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.points_multiplier IS 'Multiplicateur de points';


--
-- Name: COLUMN loyalty_tiers.benefits; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.benefits IS 'Bénéfices additionnels (JSON)';


--
-- Name: COLUMN loyalty_tiers.color; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.color IS 'Couleur du palier (hex)';


--
-- Name: COLUMN loyalty_tiers.icon; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.loyalty_tiers.icon IS 'Icône du palier';


--
-- Name: marketing_campaigns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.marketing_campaigns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    type text NOT NULL,
    value numeric DEFAULT 0,
    code character varying(50),
    description text,
    status text DEFAULT 'scheduled'::text NOT NULL,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    usage_limit integer,
    min_purchase numeric,
    coupon_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT marketing_campaigns_status_check CHECK ((status = ANY (ARRAY['active'::text, 'scheduled'::text, 'expired'::text, 'paused'::text]))),
    CONSTRAINT marketing_campaigns_type_check CHECK ((type = ANY (ARRAY['percentage'::text, 'fixed'::text, 'shipping'::text, 'bundle'::text, 'flash'::text])))
);


ALTER TABLE public.marketing_campaigns OWNER TO postgres;

--
-- Name: media_access_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.media_access_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    media_id uuid,
    user_id uuid,
    ip_address character varying(45),
    user_agent character varying(255),
    referer character varying(255),
    size_accessed character varying(50),
    accessed_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.media_access_logs OWNER TO postgres;

--
-- Name: media_files; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.media_files (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    category character varying(50) DEFAULT 'general'::character varying NOT NULL,
    original_name character varying(255) NOT NULL,
    mime_type character varying(100) NOT NULL,
    file_size bigint NOT NULL,
    width integer,
    height integer,
    variants json,
    metadata json,
    optimized boolean DEFAULT false,
    uploaded_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.media_files OWNER TO postgres;

--
-- Name: COLUMN media_files.variants; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.media_files.variants IS 'URLs des différentes tailles d''image';


--
-- Name: COLUMN media_files.metadata; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.media_files.metadata IS 'Métadonnées EXIF et autres';


--
-- Name: media_processing_jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.media_processing_jobs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    media_id uuid,
    job_type character varying(50) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    parameters json,
    result json,
    error_message text,
    started_at timestamp with time zone,
    completed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.media_processing_jobs OWNER TO postgres;

--
-- Name: messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    conversation_id uuid NOT NULL,
    sender_id uuid NOT NULL,
    sender_type text NOT NULL,
    content text NOT NULL,
    is_read boolean DEFAULT false,
    read_at timestamp with time zone,
    attachments json DEFAULT '[]'::json,
    metadata json DEFAULT '{}'::json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    CONSTRAINT messages_sender_type_check CHECK ((sender_type = ANY (ARRAY['customer'::text, 'vendor'::text])))
);


ALTER TABLE public.messages OWNER TO postgres;

--
-- Name: mobile_user_preferences; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.mobile_user_preferences (
    user_id uuid NOT NULL,
    push_notification_settings json DEFAULT '{}'::json,
    offline_cache_preferences json DEFAULT '{}'::json,
    deep_link_preferences json DEFAULT '{}'::json,
    allow_analytics boolean DEFAULT true,
    auto_sync_enabled boolean DEFAULT true,
    cache_size_limit integer DEFAULT 100,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.mobile_user_preferences OWNER TO postgres;

--
-- Name: newsletter_subscriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.newsletter_subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    email character varying(255) NOT NULL,
    status character varying(255) DEFAULT 'subscribed'::character varying,
    preferences json,
    source character varying(255),
    subscribed_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at timestamp with time zone,
    unsubscribe_reason character varying(255),
    confirmation_token character varying(255),
    is_confirmed boolean DEFAULT false,
    confirmed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.newsletter_subscriptions OWNER TO postgres;

--
-- Name: COLUMN newsletter_subscriptions.user_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.user_id IS 'Utilisateur abonné';


--
-- Name: COLUMN newsletter_subscriptions.email; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.email IS 'Adresse email';


--
-- Name: COLUMN newsletter_subscriptions.status; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.status IS 'subscribed, unsubscribed, bounced, complained';


--
-- Name: COLUMN newsletter_subscriptions.preferences; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.preferences IS 'Préférences d''abonnement (types de contenu)';


--
-- Name: COLUMN newsletter_subscriptions.source; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.source IS 'Source de l''abonnement (signup, purchase, manual)';


--
-- Name: COLUMN newsletter_subscriptions.subscribed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.subscribed_at IS 'Date d''abonnement';


--
-- Name: COLUMN newsletter_subscriptions.unsubscribed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.unsubscribed_at IS 'Date de désabonnement';


--
-- Name: COLUMN newsletter_subscriptions.unsubscribe_reason; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.unsubscribe_reason IS 'Raison du désabonnement';


--
-- Name: COLUMN newsletter_subscriptions.confirmation_token; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.confirmation_token IS 'Token de confirmation d''abonnement';


--
-- Name: COLUMN newsletter_subscriptions.is_confirmed; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.is_confirmed IS 'Abonnement confirmé';


--
-- Name: COLUMN newsletter_subscriptions.confirmed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.newsletter_subscriptions.confirmed_at IS 'Date de confirmation';


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    device_token_id uuid,
    type character varying(50) NOT NULL,
    title character varying(200) NOT NULL,
    body text NOT NULL,
    data json DEFAULT '{}'::json,
    category text NOT NULL,
    priority text DEFAULT 'normal'::text,
    image_url character varying(255),
    icon_url character varying(255),
    sound character varying(50) DEFAULT 'default'::character varying,
    display_options json DEFAULT '{}'::json,
    action_url character varying(255),
    actions json DEFAULT '[]'::json,
    scheduled_at timestamp with time zone,
    expires_at timestamp with time zone,
    is_scheduled boolean DEFAULT false,
    status text DEFAULT 'draft'::text,
    sent_at timestamp with time zone,
    delivered_at timestamp with time zone,
    read_at timestamp with time zone,
    delivery_details json DEFAULT '{}'::json,
    clicked boolean DEFAULT false,
    clicked_at timestamp with time zone,
    click_count integer DEFAULT 0,
    interaction_data json DEFAULT '{}'::json,
    target_criteria json DEFAULT '{}'::json,
    campaign_id character varying(255),
    batch_id character varying(255),
    related_order_id uuid,
    related_product_id uuid,
    related_coupon_id uuid,
    related_ticket_id uuid,
    tenant_id uuid NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT notifications_category_check CHECK ((category = ANY (ARRAY['order'::text, 'delivery'::text, 'payment'::text, 'promotion'::text, 'product'::text, 'account'::text, 'support'::text, 'system'::text, 'marketing'::text, 'reminder'::text]))),
    CONSTRAINT notifications_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text, 'urgent'::text]))),
    CONSTRAINT notifications_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'scheduled'::text, 'sending'::text, 'sent'::text, 'delivered'::text, 'read'::text, 'failed'::text, 'expired'::text])))
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: offline_cache_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.offline_cache_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid,
    data_type character varying(50) NOT NULL,
    cache_key character varying(255) NOT NULL,
    data_size integer DEFAULT 0,
    preferences json,
    cached_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    expires_at timestamp with time zone,
    last_accessed_at timestamp with time zone,
    access_count integer DEFAULT 0,
    is_valid boolean DEFAULT true
);


ALTER TABLE public.offline_cache_logs OWNER TO postgres;

--
-- Name: offline_sync_queue; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.offline_sync_queue (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid,
    change_id character varying(100) NOT NULL,
    change_type character varying(50) NOT NULL,
    change_data json NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying,
    error_message text,
    retry_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    synced_at timestamp with time zone
);


ALTER TABLE public.offline_sync_queue OWNER TO postgres;

--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    product_id uuid NOT NULL,
    store_id uuid NOT NULL,
    product_name character varying(300) NOT NULL,
    product_sku character varying(100),
    product_description text,
    product_image character varying(255),
    variant_name character varying(200),
    variant_attributes json,
    quantity integer NOT NULL,
    unit_price numeric(12,2) NOT NULL,
    total_price numeric(12,2) NOT NULL,
    currency character varying(5) DEFAULT 'FCFA'::character varying,
    discount_amount numeric(12,2) DEFAULT '0'::numeric,
    discount_reason character varying(200),
    fabric_type character varying(100),
    fabric_origin character varying(100),
    artisan_name character varying(200),
    artisan_location character varying(100),
    cultural_significance json,
    is_customized boolean DEFAULT false,
    customization_details json,
    customization_notes text,
    customization_fee numeric(12,2) DEFAULT '0'::numeric,
    status text DEFAULT 'pending'::text,
    tracking_number character varying(100),
    shipped_at timestamp with time zone,
    delivered_at timestamp with time zone,
    reviewed boolean DEFAULT false,
    rating integer,
    review_text text,
    reviewed_at timestamp with time zone,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT order_items_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'processing'::text, 'shipped'::text, 'delivered'::text, 'cancelled'::text, 'returned'::text, 'refunded'::text])))
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: order_reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_reviews (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    customer_id uuid NOT NULL,
    store_id uuid NOT NULL,
    rating integer NOT NULL,
    comment text,
    quality_rating integer,
    delivery_rating integer,
    service_rating integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    rejection_reason text,
    is_verified_purchase boolean DEFAULT true,
    metadata json,
    deleted_at timestamp with time zone,
    status text DEFAULT 'published'::text,
    CONSTRAINT order_reviews_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'published'::text, 'rejected'::text])))
);


ALTER TABLE public.order_reviews OWNER TO postgres;

--
-- Name: order_status_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_status_history (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    changed_by uuid,
    old_status character varying(50),
    new_status character varying(50) NOT NULL,
    notes text,
    location character varying(255),
    latitude numeric(10,8),
    longitude numeric(11,8),
    metadata json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.order_status_history OWNER TO postgres;

--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_number character varying(50) NOT NULL,
    customer_id uuid NOT NULL,
    store_id uuid,
    status text DEFAULT 'pending'::text,
    subtotal numeric(12,2) NOT NULL,
    shipping_cost numeric(12,2) DEFAULT '0'::numeric,
    tax_amount numeric(12,2) DEFAULT '0'::numeric,
    discount_amount numeric(12,2) DEFAULT '0'::numeric,
    total_amount numeric(12,2) NOT NULL,
    currency character varying(5) DEFAULT 'FCFA'::character varying,
    coupon_code character varying(50),
    coupon_discount numeric(12,2) DEFAULT '0'::numeric,
    delivery_address json,
    billing_address json,
    delivery_method character varying(100),
    delivery_notes character varying(255),
    estimated_delivery_date timestamp with time zone,
    actual_delivery_date timestamp with time zone,
    customer_phone character varying(20),
    customer_email character varying(255),
    customer_name character varying(200),
    tracking_number character varying(100),
    tracking_url character varying(255),
    carrier character varying(100),
    payment_method text,
    payment_status text DEFAULT 'pending'::text,
    payment_date timestamp with time zone,
    payment_reference character varying(255),
    payment_notes text,
    customer_notes text,
    admin_notes text,
    language character varying(5) DEFAULT 'fr'::character varying,
    source text DEFAULT 'web'::text,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    deleted_by uuid,
    payment_collected_at timestamp with time zone,
    payment_collected_by uuid,
    cash_collection_notes text,
    cod_collected_at timestamp with time zone,
    cod_collected_by uuid,
    cod_amount_collected numeric(12,2),
    cod_collection_notes text,
    delivered_at timestamp with time zone,
    confirmed_at timestamp with time zone,
    confirmed_by uuid,
    delivery_confirmation_notes text,
    auto_confirmed boolean DEFAULT false,
    payout_processed boolean DEFAULT false,
    payout_processed_at timestamp with time zone,
    vendor_payout_amount numeric(12,2),
    platform_commission numeric(12,2),
    custom_carrier_name character varying(200),
    custom_carrier_phone character varying(50),
    custom_carrier_email character varying(200),
    CONSTRAINT orders_payment_method_check CHECK ((payment_method = ANY (ARRAY['tmoney'::text, 'flooz'::text, 'mix_by_yas'::text, 'moov_money'::text, 'mobile_money'::text, 'orange_money'::text, 'mtn_money'::text, 'cash_on_delivery'::text, 'bank_transfer'::text, 'card'::text, 'paypal'::text, 'stripe'::text, 'wave'::text, 'other'::text]))),
    CONSTRAINT orders_payment_status_check CHECK ((payment_status = ANY (ARRAY['pending'::text, 'paid'::text, 'failed'::text, 'refunded'::text, 'partially_refunded'::text]))),
    CONSTRAINT orders_source_check CHECK ((source = ANY (ARRAY['web'::text, 'mobile'::text, 'admin'::text, 'import'::text]))),
    CONSTRAINT orders_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'paid'::text, 'confirmed'::text, 'processing'::text, 'shipped'::text, 'in_transit'::text, 'out_for_delivery'::text, 'delivered'::text, 'cancelled'::text, 'refunded'::text, 'returned'::text])))
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: COLUMN orders.delivered_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.delivered_at IS 'Date de livraison effective';


--
-- Name: COLUMN orders.confirmed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.confirmed_at IS 'Date de confirmation client';


--
-- Name: COLUMN orders.confirmed_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.confirmed_by IS 'ID du client qui a confirmé';


--
-- Name: COLUMN orders.delivery_confirmation_notes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.delivery_confirmation_notes IS 'Notes de confirmation';


--
-- Name: COLUMN orders.auto_confirmed; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.auto_confirmed IS 'Confirmation automatique après délai';


--
-- Name: COLUMN orders.payout_processed; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.payout_processed IS 'Paiement vendeur traité';


--
-- Name: COLUMN orders.payout_processed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.payout_processed_at IS 'Date traitement paiement vendeur';


--
-- Name: COLUMN orders.vendor_payout_amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.vendor_payout_amount IS 'Montant versé au vendeur (90%)';


--
-- Name: COLUMN orders.platform_commission; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.platform_commission IS 'Commission plateforme (10%)';


--
-- Name: payment_config; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_config (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    payment_method character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    config json NOT NULL,
    settings json,
    is_enabled boolean DEFAULT false,
    is_test_mode boolean DEFAULT true,
    transaction_fee_percentage numeric(5,2) DEFAULT '0'::numeric,
    transaction_fee_fixed numeric(10,2) DEFAULT '0'::numeric,
    min_amount numeric(10,2) DEFAULT '0'::numeric,
    max_amount numeric(12,2),
    supported_countries json,
    supported_currencies json,
    icon_url character varying(500),
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.payment_config OWNER TO postgres;

--
-- Name: COLUMN payment_config.payment_method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.payment_method IS 'tmoney, flooz, orange_money, stripe, paypal, etc.';


--
-- Name: COLUMN payment_config.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.name IS 'Nom affiché';


--
-- Name: COLUMN payment_config.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.description IS 'Description';


--
-- Name: COLUMN payment_config.config; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.config IS 'Configuration (API keys, secrets, etc.) - JSON encrypted';


--
-- Name: COLUMN payment_config.settings; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.settings IS 'Paramètres additionnels (JSON)';


--
-- Name: COLUMN payment_config.is_test_mode; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.is_test_mode IS 'Mode test activé';


--
-- Name: COLUMN payment_config.transaction_fee_percentage; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.transaction_fee_percentage IS 'Frais de transaction (%)';


--
-- Name: COLUMN payment_config.transaction_fee_fixed; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.transaction_fee_fixed IS 'Frais fixes';


--
-- Name: COLUMN payment_config.min_amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.min_amount IS 'Montant minimum';


--
-- Name: COLUMN payment_config.max_amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.max_amount IS 'Montant maximum (null = illimité)';


--
-- Name: COLUMN payment_config.supported_countries; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.supported_countries IS 'Pays supportés (JSON array)';


--
-- Name: COLUMN payment_config.supported_currencies; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.supported_currencies IS 'Devises supportées (JSON array)';


--
-- Name: COLUMN payment_config.icon_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.payment_config.icon_url IS 'URL de l''icône';


--
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    payment_reference character varying(100) NOT NULL,
    order_id uuid,
    customer_id uuid NOT NULL,
    store_id uuid,
    payment_method text NOT NULL,
    status text DEFAULT 'pending'::text,
    amount numeric(12,2) NOT NULL,
    currency character varying(5) DEFAULT 'FCFA'::character varying,
    exchange_rate numeric(10,6) DEFAULT '1'::numeric,
    fee_amount numeric(12,2) DEFAULT '0'::numeric,
    net_amount numeric(12,2) NOT NULL,
    provider_transaction_id character varying(255),
    provider_reference character varying(255),
    provider_response json,
    provider_status character varying(100),
    phone_number character varying(20),
    operator character varying(50),
    wallet_id character varying(100),
    bank_name character varying(200),
    account_number character varying(100),
    account_holder character varying(200),
    swift_code character varying(20),
    iban character varying(50),
    card_last_four character varying(4),
    card_brand character varying(20),
    card_type character varying(20),
    initiated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    processed_at timestamp with time zone,
    completed_at timestamp with time zone,
    expires_at timestamp with time zone,
    retry_count integer DEFAULT 0,
    last_retry_at timestamp with time zone,
    max_retries integer DEFAULT 3,
    webhook_data json,
    webhook_received_at timestamp with time zone,
    webhook_verified boolean DEFAULT false,
    customer_notified boolean DEFAULT false,
    store_notified boolean DEFAULT false,
    notification_sent_at timestamp with time zone,
    reconciled boolean DEFAULT false,
    reconciled_at timestamp with time zone,
    reconciled_by uuid,
    platform_commission numeric(12,2) DEFAULT '0'::numeric,
    store_payout numeric(12,2) NOT NULL,
    payout_processed boolean DEFAULT false,
    payout_date timestamp with time zone,
    notes text,
    failure_reason text,
    metadata json,
    customer_name character varying(200),
    customer_email character varying(255),
    customer_phone character varying(20),
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_by uuid,
    updated_by uuid,
    CONSTRAINT payments_payment_method_check CHECK ((payment_method = ANY (ARRAY['tmoney'::text, 'flooz'::text, 'mix_by_yas'::text, 'moov_money'::text, 'mobile_money'::text, 'orange_money'::text, 'mtn_money'::text, 'cash_on_delivery'::text, 'bank_transfer'::text, 'card'::text, 'paypal'::text, 'stripe'::text, 'wave'::text, 'other'::text]))),
    CONSTRAINT payments_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'cancelled'::text, 'expired'::text, 'refunded'::text, 'partially_refunded'::text])))
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- Name: platform_revenue_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.platform_revenue_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    source_type text NOT NULL,
    source_id uuid,
    vendor_id uuid,
    amount numeric(10,2) NOT NULL,
    currency character varying(10) DEFAULT 'FCFA'::character varying,
    transaction_type text NOT NULL,
    status text DEFAULT 'completed'::text,
    payment_method character varying(50),
    reference character varying(255),
    description text,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT platform_revenue_transactions_source_type_check CHECK ((source_type = ANY (ARRAY['commission'::text, 'subscription'::text, 'featured_listing'::text, 'other'::text]))),
    CONSTRAINT platform_revenue_transactions_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'completed'::text, 'failed'::text, 'refunded'::text]))),
    CONSTRAINT platform_revenue_transactions_transaction_type_check CHECK ((transaction_type = ANY (ARRAY['commission_remittance'::text, 'subscription_payment'::text, 'featured_listing_payment'::text, 'penalty'::text, 'other'::text])))
);


ALTER TABLE public.platform_revenue_transactions OWNER TO postgres;

--
-- Name: platform_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.platform_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    key character varying(255) NOT NULL,
    category character varying(100) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    value text,
    value_type character varying(50) DEFAULT 'string'::character varying,
    default_value text,
    validation_rules json,
    is_required boolean DEFAULT false,
    is_public boolean DEFAULT false,
    "group" character varying(100),
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.platform_settings OWNER TO postgres;

--
-- Name: COLUMN platform_settings.key; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.key IS 'Clé du paramètre';


--
-- Name: COLUMN platform_settings.category; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.category IS 'general, payment, shipping, commission, etc.';


--
-- Name: COLUMN platform_settings.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.name IS 'Nom du paramètre';


--
-- Name: COLUMN platform_settings.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.description IS 'Description';


--
-- Name: COLUMN platform_settings.value; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.value IS 'Valeur (peut être JSON stringifié)';


--
-- Name: COLUMN platform_settings.value_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.value_type IS 'string, number, boolean, json, array';


--
-- Name: COLUMN platform_settings.default_value; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.default_value IS 'Valeur par défaut';


--
-- Name: COLUMN platform_settings.validation_rules; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.validation_rules IS 'Règles de validation (JSON)';


--
-- Name: COLUMN platform_settings.is_public; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings.is_public IS 'Visible côté frontend';


--
-- Name: COLUMN platform_settings."group"; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.platform_settings."group" IS 'Groupe de paramètres';


--
-- Name: product_attribute_options; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_attribute_options (
    id integer NOT NULL,
    attribute character varying(50) NOT NULL,
    value character varying(100) NOT NULL,
    label character varying(100) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.product_attribute_options OWNER TO postgres;

--
-- Name: product_attribute_options_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_attribute_options_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.product_attribute_options_id_seq OWNER TO postgres;

--
-- Name: product_attribute_options_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_attribute_options_id_seq OWNED BY public.product_attribute_options.id;


--
-- Name: product_reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_reviews (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid NOT NULL,
    customer_id uuid NOT NULL,
    order_id uuid,
    rating integer NOT NULL,
    title character varying(200),
    comment text,
    media_urls json,
    status text,
    moderation_notes text,
    moderated_by uuid,
    moderated_at timestamp with time zone,
    verified_purchase boolean DEFAULT false,
    purchase_variant character varying(255),
    helpful_count integer DEFAULT 0,
    not_helpful_count integer DEFAULT 0,
    seller_response text,
    seller_response_date timestamp with time zone,
    seller_response_by uuid,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    report_count integer DEFAULT 0,
    CONSTRAINT product_reviews_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'published'::text, 'rejected'::text, 'hidden'::text])))
);


ALTER TABLE public.product_reviews OWNER TO postgres;

--
-- Name: product_variants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_variants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid NOT NULL,
    sku character varying(100) NOT NULL,
    barcode character varying(100),
    name character varying(200) NOT NULL,
    color character varying(100),
    color_hex character varying(10),
    size character varying(50),
    material character varying(100),
    pattern character varying(100),
    custom_attributes json,
    price numeric(12,2),
    compare_at_price numeric(12,2),
    cost_price numeric(12,2),
    stock_quantity integer DEFAULT 0,
    reserved_quantity integer DEFAULT 0,
    low_stock_threshold integer DEFAULT 5,
    track_inventory boolean DEFAULT true,
    allow_backorders boolean DEFAULT false,
    weight numeric(8,2),
    dimensions json,
    shipping_dimensions json,
    images json,
    primary_image character varying(255),
    status text DEFAULT 'active'::text,
    available boolean DEFAULT true,
    "position" integer DEFAULT 0,
    sales_count integer DEFAULT 0,
    total_revenue numeric(15,2) DEFAULT '0'::numeric,
    views_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    CONSTRAINT product_variants_status_check CHECK ((status = ANY (ARRAY['active'::text, 'inactive'::text, 'out_of_stock'::text])))
);


ALTER TABLE public.product_variants OWNER TO postgres;

--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(300) NOT NULL,
    slug character varying(300) NOT NULL,
    description text,
    short_description text,
    sku character varying(100),
    barcode character varying(100),
    store_id uuid NOT NULL,
    category_id uuid NOT NULL,
    price numeric(12,2) NOT NULL,
    compare_at_price numeric(12,2),
    cost_price numeric(12,2),
    currency character varying(5) DEFAULT 'FCFA'::character varying,
    fabric_type character varying(100),
    fabric_origin character varying(100),
    cultural_significance json,
    care_instructions character varying(255),
    dimensions json,
    weight numeric(8,2),
    colors_available json,
    sizes_available json,
    materials json,
    stock_quantity integer DEFAULT 0,
    reserved_quantity integer DEFAULT 0,
    low_stock_threshold integer DEFAULT 5,
    track_inventory boolean DEFAULT true,
    allow_backorders boolean DEFAULT false,
    status text DEFAULT 'draft'::text,
    featured boolean DEFAULT false,
    customizable boolean DEFAULT false,
    images json,
    videos json,
    primary_image character varying(255),
    requires_shipping boolean DEFAULT true,
    shipping_weight numeric(8,2),
    shipping_dimensions json,
    fragile boolean DEFAULT false,
    meta_title character varying(255),
    meta_description text,
    meta_keywords json,
    translations json,
    views_count integer DEFAULT 0,
    sales_count integer DEFAULT 0,
    total_revenue numeric(15,2) DEFAULT '0'::numeric,
    average_rating numeric(3,2) DEFAULT '0'::numeric,
    reviews_count integer DEFAULT 0,
    wishlist_count integer DEFAULT 0,
    artisan_name character varying(200),
    artisan_story text,
    artisan_location character varying(100),
    attributes json,
    variants json,
    seasons json,
    occasions json,
    tags json,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    deleted_by uuid,
    vendor_id uuid,
    CONSTRAINT products_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'active'::text, 'inactive'::text, 'out_of_stock'::text])))
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: push_notification_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.push_notification_logs (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid,
    fcm_token text,
    notification_type character varying(50),
    title character varying(255),
    body text,
    data json,
    context json,
    status character varying(20) DEFAULT 'pending'::character varying,
    fcm_response text,
    error_message text,
    sent_at timestamp with time zone,
    delivered_at timestamp with time zone,
    clicked_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.push_notification_logs OWNER TO postgres;

--
-- Name: referral_codes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.referral_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    referrer_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    code character varying(20) NOT NULL,
    type character varying(50) DEFAULT 'user'::character varying,
    max_uses integer DEFAULT 50,
    current_uses integer DEFAULT 0,
    expires_at timestamp with time zone,
    referrer_bonus numeric(10,2) DEFAULT '0'::numeric,
    referred_bonus numeric(10,2) DEFAULT '0'::numeric,
    bonus_type character varying(50) DEFAULT 'points'::character varying,
    minimum_order_amount numeric(10,2) DEFAULT '0'::numeric,
    requires_first_purchase boolean DEFAULT true,
    is_active boolean DEFAULT true,
    metadata json DEFAULT '{}'::json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.referral_codes OWNER TO postgres;

--
-- Name: referral_rewards; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.referral_rewards (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    referral_id uuid NOT NULL,
    user_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    reward_type character varying(50) NOT NULL,
    amount numeric(10,2) NOT NULL,
    currency character varying(5) DEFAULT 'FCFA'::character varying,
    status text DEFAULT 'pending'::text,
    awarded_at timestamp with time zone,
    used_at timestamp with time zone,
    expires_at timestamp with time zone,
    external_reference character varying(255),
    metadata json DEFAULT '{}'::json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT referral_rewards_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'awarded'::text, 'used'::text, 'expired'::text])))
);


ALTER TABLE public.referral_rewards OWNER TO postgres;

--
-- Name: referrals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.referrals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    referral_code_id uuid NOT NULL,
    referrer_id uuid NOT NULL,
    referred_id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    status text DEFAULT 'pending'::text,
    referred_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    registered_at timestamp with time zone,
    first_purchase_at timestamp with time zone,
    bonus_awarded_at timestamp with time zone,
    referrer_bonus_awarded numeric(10,2) DEFAULT '0'::numeric,
    referred_bonus_awarded numeric(10,2) DEFAULT '0'::numeric,
    bonus_type character varying(255),
    triggering_order_id uuid,
    triggering_order_amount numeric(10,2) DEFAULT '0'::numeric,
    source character varying(100),
    campaign character varying(100),
    tracking_data json DEFAULT '{}'::json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT referrals_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'active'::text, 'completed'::text, 'expired'::text, 'cancelled'::text])))
);


ALTER TABLE public.referrals OWNER TO postgres;

--
-- Name: report_exports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.report_exports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    file_name character varying(255) NOT NULL,
    file_path character varying(255) NOT NULL,
    file_type character varying(255) NOT NULL,
    file_size bigint,
    report_type character varying(255) NOT NULL,
    filters_used json,
    generated_by uuid,
    scheduled_report_id uuid,
    status character varying(255) DEFAULT 'pending'::character varying,
    expires_at timestamp with time zone,
    metadata json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.report_exports OWNER TO postgres;

--
-- Name: COLUMN report_exports.file_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.file_name IS 'Nom du fichier exporté';


--
-- Name: COLUMN report_exports.file_path; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.file_path IS 'Chemin vers le fichier';


--
-- Name: COLUMN report_exports.file_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.file_type IS 'Type: pdf, xlsx, csv';


--
-- Name: COLUMN report_exports.file_size; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.file_size IS 'Taille du fichier en bytes';


--
-- Name: COLUMN report_exports.report_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.report_type IS 'Type de rapport';


--
-- Name: COLUMN report_exports.filters_used; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.filters_used IS 'Filtres utilisés pour générer';


--
-- Name: COLUMN report_exports.generated_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.generated_by IS 'Utilisateur ayant généré';


--
-- Name: COLUMN report_exports.scheduled_report_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.scheduled_report_id IS 'Rapport programmé source';


--
-- Name: COLUMN report_exports.status; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.status IS 'pending, completed, failed, expired';


--
-- Name: COLUMN report_exports.expires_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.expires_at IS 'Date d''expiration du fichier';


--
-- Name: COLUMN report_exports.metadata; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.report_exports.metadata IS 'Métadonnées additionnelles';


--
-- Name: review_helpfulness; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.review_helpfulness (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    review_id uuid NOT NULL,
    user_id uuid NOT NULL,
    is_helpful boolean NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.review_helpfulness OWNER TO postgres;

--
-- Name: review_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.review_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    review_id uuid NOT NULL,
    reporter_id uuid NOT NULL,
    reason text NOT NULL,
    status text DEFAULT 'pending'::text,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    admin_notes text,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT review_reports_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'reviewed'::text, 'resolved'::text, 'dismissed'::text])))
);


ALTER TABLE public.review_reports OWNER TO postgres;

--
-- Name: scheduled_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.scheduled_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    type character varying(255) NOT NULL,
    format character varying(255) DEFAULT 'pdf'::character varying NOT NULL,
    frequency character varying(255) NOT NULL,
    filters json,
    recipients json NOT NULL,
    created_by uuid,
    is_active boolean DEFAULT true,
    last_generated_at timestamp with time zone,
    next_generation_at timestamp with time zone,
    generation_log json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.scheduled_reports OWNER TO postgres;

--
-- Name: COLUMN scheduled_reports.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.name IS 'Nom du rapport programmé';


--
-- Name: COLUMN scheduled_reports.type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.type IS 'Type: sales, inventory, customers, orders';


--
-- Name: COLUMN scheduled_reports.format; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.format IS 'Format: pdf, excel, csv';


--
-- Name: COLUMN scheduled_reports.frequency; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.frequency IS 'Fréquence: daily, weekly, monthly, yearly';


--
-- Name: COLUMN scheduled_reports.filters; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.filters IS 'Filtres JSON pour le rapport';


--
-- Name: COLUMN scheduled_reports.recipients; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.recipients IS 'Liste des emails destinataires';


--
-- Name: COLUMN scheduled_reports.created_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.created_by IS 'Créateur du rapport';


--
-- Name: COLUMN scheduled_reports.is_active; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.is_active IS 'Rapport actif ou non';


--
-- Name: COLUMN scheduled_reports.last_generated_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.last_generated_at IS 'Dernière génération';


--
-- Name: COLUMN scheduled_reports.next_generation_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.next_generation_at IS 'Prochaine génération';


--
-- Name: COLUMN scheduled_reports.generation_log; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.scheduled_reports.generation_log IS 'Log des générations';


--
-- Name: security_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.security_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    event_type character varying(100) NOT NULL,
    event_category character varying(50) DEFAULT 'security'::character varying,
    description text,
    metadata json,
    ip_address character varying(45),
    user_agent character varying(255),
    session_id character varying(100),
    result text DEFAULT 'info'::text,
    risk_level integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT security_logs_result_check CHECK ((result = ANY (ARRAY['success'::text, 'failure'::text, 'warning'::text, 'info'::text])))
);


ALTER TABLE public.security_logs OWNER TO postgres;

--
-- Name: shipping_rates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shipping_rates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    zone_id uuid NOT NULL,
    store_id uuid,
    name character varying(255) NOT NULL,
    description text,
    base_price numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    price_per_kg numeric(10,2) DEFAULT '0'::numeric,
    price_per_km numeric(10,2) DEFAULT '0'::numeric,
    free_shipping_threshold numeric(10,2),
    max_weight_kg numeric(10,2),
    max_dimensions_cm numeric(10,2),
    estimated_days_min integer,
    estimated_days_max integer,
    is_active boolean DEFAULT true,
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.shipping_rates OWNER TO postgres;

--
-- Name: COLUMN shipping_rates.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.name IS 'Nom: Standard, Express, etc.';


--
-- Name: COLUMN shipping_rates.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.description IS 'Description de la méthode';


--
-- Name: COLUMN shipping_rates.base_price; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.base_price IS 'Prix de base';


--
-- Name: COLUMN shipping_rates.price_per_kg; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.price_per_kg IS 'Prix par kg supplémentaire';


--
-- Name: COLUMN shipping_rates.price_per_km; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.price_per_km IS 'Prix par km (si applicable)';


--
-- Name: COLUMN shipping_rates.free_shipping_threshold; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.free_shipping_threshold IS 'Seuil pour livraison gratuite';


--
-- Name: COLUMN shipping_rates.max_weight_kg; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.max_weight_kg IS 'Poids maximum en kg';


--
-- Name: COLUMN shipping_rates.max_dimensions_cm; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.max_dimensions_cm IS 'Dimensions maximum (cm)';


--
-- Name: COLUMN shipping_rates.estimated_days_min; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.estimated_days_min IS 'Jours minimum de livraison';


--
-- Name: COLUMN shipping_rates.estimated_days_max; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_rates.estimated_days_max IS 'Jours maximum de livraison';


--
-- Name: shipping_zones; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shipping_zones (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    country character varying(100) DEFAULT 'TG'::character varying,
    regions json,
    cities json,
    postal_codes json,
    zone_type text DEFAULT 'city'::text NOT NULL,
    is_active boolean DEFAULT true,
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    vendor_id uuid,
    CONSTRAINT shipping_zones_zone_type_check CHECK ((zone_type = ANY (ARRAY['country'::text, 'region'::text, 'city'::text, 'postal_code'::text, 'custom'::text])))
);


ALTER TABLE public.shipping_zones OWNER TO postgres;

--
-- Name: COLUMN shipping_zones.name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.name IS 'Nom de la zone (ex: Lomé Centre, Togo Nord)';


--
-- Name: COLUMN shipping_zones.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.description IS 'Description de la zone';


--
-- Name: COLUMN shipping_zones.country; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.country IS 'Pays';


--
-- Name: COLUMN shipping_zones.regions; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.regions IS 'Régions incluses (JSON array)';


--
-- Name: COLUMN shipping_zones.cities; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.cities IS 'Villes incluses (JSON array)';


--
-- Name: COLUMN shipping_zones.postal_codes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.postal_codes IS 'Codes postaux inclus (JSON array)';


--
-- Name: COLUMN shipping_zones.sort_order; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.sort_order IS 'Ordre d''affichage';


--
-- Name: COLUMN shipping_zones.vendor_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.shipping_zones.vendor_id IS 'Vendeur propriétaire de la zone';


--
-- Name: stock_movements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stock_movements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid NOT NULL,
    variant_id uuid,
    variant_sku character varying(100),
    movement_type text NOT NULL,
    quantity_change integer NOT NULL,
    quantity_before integer NOT NULL,
    quantity_after integer NOT NULL,
    reference_id uuid,
    reference_type character varying(50),
    reason text,
    notes text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT stock_movements_movement_type_check CHECK ((movement_type = ANY (ARRAY['sale'::text, 'purchase'::text, 'adjustment'::text, 'return'::text, 'damage'::text, 'theft'::text, 'transfer'::text, 'initial_stock'::text, 'other'::text])))
);


ALTER TABLE public.stock_movements OWNER TO postgres;

--
-- Name: COLUMN stock_movements.variant_sku; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.variant_sku IS 'SKU de la variante';


--
-- Name: COLUMN stock_movements.quantity_change; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.quantity_change IS 'Changement de quantité (+ ou -)';


--
-- Name: COLUMN stock_movements.quantity_before; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.quantity_before IS 'Quantité avant le mouvement';


--
-- Name: COLUMN stock_movements.quantity_after; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.quantity_after IS 'Quantité après le mouvement';


--
-- Name: COLUMN stock_movements.reference_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.reference_id IS 'ID de référence (order_id, purchase_id, etc.)';


--
-- Name: COLUMN stock_movements.reference_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.reference_type IS 'Type: order, purchase, adjustment, etc.';


--
-- Name: COLUMN stock_movements.reason; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.reason IS 'Raison du mouvement';


--
-- Name: COLUMN stock_movements.notes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stock_movements.notes IS 'Notes additionnelles';


--
-- Name: stores; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(200) NOT NULL,
    slug character varying(200) NOT NULL,
    description text,
    short_description text,
    owner_id uuid NOT NULL,
    logo_url character varying(255),
    banner_url character varying(255),
    theme_color character varying(7) DEFAULT '#8B2E2E'::character varying,
    brand_colors json,
    email character varying(255),
    phone character varying(20),
    whatsapp character varying(20),
    website character varying(255),
    social_links json,
    country character varying(100) NOT NULL,
    region character varying(100),
    city character varying(100) NOT NULL,
    address text NOT NULL,
    postal_code character varying(20),
    latitude numeric(10,8),
    longitude numeric(11,8),
    business_registration_number character varying(100),
    tax_number character varying(100),
    business_type character varying(50),
    status text DEFAULT 'pending'::text,
    is_verified boolean DEFAULT false,
    featured boolean DEFAULT false,
    commission_rate numeric(5,2) DEFAULT '10'::numeric,
    return_policy text,
    shipping_policy text,
    privacy_policy text,
    terms_conditions text,
    translations json,
    default_language character varying(5) DEFAULT 'fr'::character varying,
    supported_languages json DEFAULT '["fr"]'::json,
    default_currency character varying(5) DEFAULT 'FCFA'::character varying,
    accepted_currencies json,
    payment_methods json,
    total_orders integer DEFAULT 0,
    total_revenue numeric(15,2) DEFAULT '0'::numeric,
    average_rating numeric(3,2) DEFAULT '0'::numeric,
    total_reviews integer DEFAULT 0,
    total_products integer DEFAULT 0,
    followers_count integer DEFAULT 0,
    meta_title character varying(255),
    meta_description text,
    meta_keywords json,
    opening_hours json,
    timezone character varying(50) DEFAULT 'Africa/Lome'::character varying,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    deleted_by uuid,
    application_number character varying(50),
    documents json,
    CONSTRAINT stores_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'under_review'::text, 'active'::text, 'suspended'::text, 'closed'::text])))
);


ALTER TABLE public.stores OWNER TO postgres;

--
-- Name: COLUMN stores.documents; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.stores.documents IS 'URLs des documents de candidature: idCard, proofOfAddress, businessCertificate';


--
-- Name: system_config; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_config (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    key character varying(100) NOT NULL,
    value json NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.system_config OWNER TO postgres;

--
-- Name: system_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    level character varying(255) NOT NULL,
    category character varying(255) NOT NULL,
    action character varying(255),
    message text NOT NULL,
    metadata json,
    user_id uuid,
    user_role character varying(255),
    ip_address character varying(255),
    user_agent character varying(255),
    endpoint character varying(255),
    method character varying(255),
    response_status integer,
    response_time integer,
    session_id character varying(255),
    request_data json,
    error_stack json,
    environment character varying(255) DEFAULT 'development'::character varying,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.system_logs OWNER TO postgres;

--
-- Name: COLUMN system_logs.level; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.level IS 'debug, info, warn, error, critical';


--
-- Name: COLUMN system_logs.category; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.category IS 'auth, user_action, system, api, security, payment';


--
-- Name: COLUMN system_logs.action; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.action IS 'Action spécifique effectuée';


--
-- Name: COLUMN system_logs.message; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.message IS 'Message de log';


--
-- Name: COLUMN system_logs.metadata; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.metadata IS 'Données additionnelles (JSON)';


--
-- Name: COLUMN system_logs.user_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.user_id IS 'Utilisateur concerné';


--
-- Name: COLUMN system_logs.user_role; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.user_role IS 'Rôle de l''utilisateur au moment de l''action';


--
-- Name: COLUMN system_logs.ip_address; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.ip_address IS 'Adresse IP';


--
-- Name: COLUMN system_logs.user_agent; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.user_agent IS 'User agent du navigateur';


--
-- Name: COLUMN system_logs.endpoint; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.endpoint IS 'Endpoint API appelé';


--
-- Name: COLUMN system_logs.method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.method IS 'Méthode HTTP';


--
-- Name: COLUMN system_logs.response_status; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.response_status IS 'Code de réponse HTTP';


--
-- Name: COLUMN system_logs.response_time; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.response_time IS 'Temps de réponse en ms';


--
-- Name: COLUMN system_logs.session_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.session_id IS 'ID de session';


--
-- Name: COLUMN system_logs.request_data; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.request_data IS 'Données de la requête (sans mots de passe)';


--
-- Name: COLUMN system_logs.error_stack; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.error_stack IS 'Stack trace en cas d''erreur';


--
-- Name: COLUMN system_logs.environment; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.system_logs.environment IS 'Environnement (dev, prod, test)';


--
-- Name: ticket_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ticket_messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ticket_id uuid NOT NULL,
    user_id uuid NOT NULL,
    message text NOT NULL,
    message_type text DEFAULT 'customer_message'::text,
    is_public boolean DEFAULT true,
    is_internal boolean DEFAULT false,
    attachments json DEFAULT '[]'::json,
    metadata json DEFAULT '{}'::json,
    read_by_customer boolean DEFAULT false,
    read_by_agent boolean DEFAULT false,
    read_at timestamp with time zone,
    email_message_id character varying(255),
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    CONSTRAINT ticket_messages_message_type_check CHECK ((message_type = ANY (ARRAY['customer_message'::text, 'agent_response'::text, 'system_note'::text, 'internal_note'::text, 'auto_response'::text])))
);


ALTER TABLE public.ticket_messages OWNER TO postgres;

--
-- Name: tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tickets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ticket_number character varying(20) NOT NULL,
    user_id uuid NOT NULL,
    assigned_to uuid,
    subject character varying(300) NOT NULL,
    description text NOT NULL,
    priority text DEFAULT 'medium'::text,
    category text DEFAULT 'general_support'::text,
    status text DEFAULT 'open'::text,
    order_id uuid,
    product_id uuid,
    satisfaction_rating integer,
    satisfaction_comment text,
    attachments json DEFAULT '[]'::json,
    tags json DEFAULT '[]'::json,
    first_response_at timestamp with time zone,
    resolved_at timestamp with time zone,
    closed_at timestamp with time zone,
    email_thread_id character varying(255),
    chat_enabled boolean DEFAULT false,
    chat_room_id character varying(50),
    department text DEFAULT 'customer_service'::text,
    escalation_level integer DEFAULT 0,
    escalated_by uuid,
    escalated_at timestamp with time zone,
    first_response_time integer,
    resolution_time integer,
    tenant_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    CONSTRAINT tickets_category_check CHECK ((category = ANY (ARRAY['order_issue'::text, 'payment_problem'::text, 'product_question'::text, 'account_help'::text, 'technical_issue'::text, 'refund_request'::text, 'shipping_inquiry'::text, 'general_support'::text, 'bug_report'::text, 'feature_request'::text]))),
    CONSTRAINT tickets_department_check CHECK ((department = ANY (ARRAY['customer_service'::text, 'technical_support'::text, 'billing'::text, 'sales'::text, 'management'::text]))),
    CONSTRAINT tickets_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'urgent'::text]))),
    CONSTRAINT tickets_status_check CHECK ((status = ANY (ARRAY['open'::text, 'in_progress'::text, 'pending'::text, 'resolved'::text, 'closed'::text, 'escalated'::text])))
);


ALTER TABLE public.tickets OWNER TO postgres;

--
-- Name: user_addresses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_addresses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    first_name character varying(255) NOT NULL,
    last_name character varying(255) NOT NULL,
    phone character varying(50) NOT NULL,
    email character varying(255),
    address_line_1 text NOT NULL,
    address_line_2 text,
    city character varying(255) NOT NULL,
    postal_code character varying(20),
    country character varying(10) DEFAULT 'CI'::character varying,
    state character varying(255),
    type character varying(20) DEFAULT 'shipping'::character varying NOT NULL,
    is_default boolean DEFAULT false,
    label character varying(100),
    latitude numeric(10,7),
    longitude numeric(10,7),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    location_url text
);


ALTER TABLE public.user_addresses OWNER TO postgres;

--
-- Name: COLUMN user_addresses.location_url; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.user_addresses.location_url IS 'URL Google Maps de la localisation';


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    phone character varying(20),
    birth_date date,
    gender text,
    avatar_url text,
    bio text,
    preferred_language character varying(5) DEFAULT 'fr'::character varying,
    preferred_currency character varying(5) DEFAULT 'FCFA'::character varying,
    country character varying(100),
    city character varying(100),
    address text,
    postal_code character varying(20),
    role text DEFAULT 'customer'::text,
    status text DEFAULT 'pending'::text,
    email_verified boolean DEFAULT false,
    phone_verified boolean DEFAULT false,
    tenant_id uuid,
    email_verification_token character varying(255),
    email_verification_expires timestamp with time zone,
    password_reset_token character varying(255),
    password_reset_expires timestamp with time zone,
    two_factor_secret character varying(255),
    two_factor_enabled boolean DEFAULT false,
    last_login timestamp with time zone,
    last_login_ip character varying(45),
    loyalty_points integer DEFAULT 0,
    loyalty_tier text DEFAULT 'bronze'::text,
    marketing_emails boolean DEFAULT true,
    marketing_sms boolean DEFAULT false,
    order_notifications boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    deleted_by uuid,
    CONSTRAINT users_gender_check CHECK ((gender = ANY (ARRAY['male'::text, 'female'::text, 'other'::text]))),
    CONSTRAINT users_loyalty_tier_check CHECK ((loyalty_tier = ANY (ARRAY['bronze'::text, 'silver'::text, 'gold'::text, 'platinum'::text]))),
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['customer'::text, 'vendor'::text, 'admin'::text]))),
    CONSTRAINT users_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'active'::text, 'suspended'::text, 'banned'::text])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: vendor_applications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_applications (
    id integer NOT NULL,
    user_id uuid NOT NULL,
    store_name character varying(255) NOT NULL,
    store_description text,
    business_type character varying(50) DEFAULT 'individual'::character varying,
    category_ids json,
    siret character varying(50),
    phone character varying(20) NOT NULL,
    address character varying(500),
    city character varying(100),
    postal_code character varying(20),
    country character varying(2) DEFAULT 'CI'::character varying,
    status text DEFAULT 'pending'::text,
    submitted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    approved_at timestamp with time zone,
    rejected_at timestamp with time zone,
    approved_by uuid,
    rejected_by uuid,
    rejection_reason text,
    admin_notes text,
    CONSTRAINT vendor_applications_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])))
);


ALTER TABLE public.vendor_applications OWNER TO postgres;

--
-- Name: vendor_applications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vendor_applications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vendor_applications_id_seq OWNER TO postgres;

--
-- Name: vendor_applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vendor_applications_id_seq OWNED BY public.vendor_applications.id;


--
-- Name: vendor_balance_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_balance_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    transaction_type character varying(50) NOT NULL,
    amount numeric(12,2) NOT NULL,
    balance_after numeric(12,2) NOT NULL,
    currency character varying(10) DEFAULT 'FCFA'::character varying,
    reference_type character varying(50),
    reference_id uuid,
    description text,
    status character varying(20) DEFAULT 'pending'::character varying,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    processed_at timestamp with time zone
);


ALTER TABLE public.vendor_balance_transactions OWNER TO postgres;

--
-- Name: COLUMN vendor_balance_transactions.transaction_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.transaction_type IS 'Type: order_payment, pending_to_available, payout, refund, etc.';


--
-- Name: COLUMN vendor_balance_transactions.amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.amount IS 'Montant de la transaction';


--
-- Name: COLUMN vendor_balance_transactions.balance_after; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.balance_after IS 'Solde après la transaction';


--
-- Name: COLUMN vendor_balance_transactions.currency; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.currency IS 'Devise';


--
-- Name: COLUMN vendor_balance_transactions.reference_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.reference_type IS 'Type: order, payout, refund, etc.';


--
-- Name: COLUMN vendor_balance_transactions.reference_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.reference_id IS 'ID de l''entité référencée';


--
-- Name: COLUMN vendor_balance_transactions.description; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.description IS 'Description de la transaction';


--
-- Name: COLUMN vendor_balance_transactions.status; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.status IS 'Status: pending, completed, failed, cancelled';


--
-- Name: COLUMN vendor_balance_transactions.metadata; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.metadata IS 'Métadonnées supplémentaires';


--
-- Name: COLUMN vendor_balance_transactions.processed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balance_transactions.processed_at IS 'Date de traitement';


--
-- Name: vendor_balances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_balances (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    available_balance numeric(12,2) DEFAULT '0'::numeric,
    pending_balance numeric(12,2) DEFAULT '0'::numeric,
    total_earnings numeric(12,2) DEFAULT '0'::numeric,
    total_withdrawn numeric(12,2) DEFAULT '0'::numeric,
    total_commission_paid numeric(12,2) DEFAULT '0'::numeric,
    currency character varying(3) DEFAULT 'FCFA'::character varying,
    payment_method character varying(50),
    payment_details json,
    status text DEFAULT 'active'::text,
    freeze_reason text,
    last_transaction_at timestamp with time zone,
    last_transaction_amount numeric(12,2),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT vendor_balances_status_check CHECK ((status = ANY (ARRAY['active'::text, 'frozen'::text, 'suspended'::text])))
);


ALTER TABLE public.vendor_balances OWNER TO postgres;

--
-- Name: COLUMN vendor_balances.available_balance; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.available_balance IS 'Solde disponible pour retrait';


--
-- Name: COLUMN vendor_balances.pending_balance; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.pending_balance IS 'Solde en attente (commandes non livrées)';


--
-- Name: COLUMN vendor_balances.total_earnings; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.total_earnings IS 'Total des revenus depuis le début';


--
-- Name: COLUMN vendor_balances.total_withdrawn; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.total_withdrawn IS 'Total retiré';


--
-- Name: COLUMN vendor_balances.total_commission_paid; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.total_commission_paid IS 'Total commissions payées à la plateforme';


--
-- Name: COLUMN vendor_balances.currency; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.currency IS 'Devise du compte';


--
-- Name: COLUMN vendor_balances.payment_method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.payment_method IS 'Méthode de paiement préférée';


--
-- Name: COLUMN vendor_balances.payment_details; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.payment_details IS 'Détails de paiement (compte bancaire, mobile money, etc.)';


--
-- Name: COLUMN vendor_balances.freeze_reason; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_balances.freeze_reason IS 'Raison du gel du compte';


--
-- Name: vendor_carriers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_carriers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name character varying(120) NOT NULL,
    type text DEFAULT 'company'::text NOT NULL,
    phone character varying(30),
    whatsapp character varying(30),
    email character varying(150),
    address character varying(255),
    tracking_url character varying(500),
    notes text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT vendor_carriers_type_check CHECK ((type = ANY (ARRAY['company'::text, 'personal'::text])))
);


ALTER TABLE public.vendor_carriers OWNER TO postgres;

--
-- Name: vendor_cod_debts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_cod_debts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    order_id uuid NOT NULL,
    total_collected numeric(12,2) NOT NULL,
    platform_commission numeric(12,2) NOT NULL,
    vendor_amount numeric(12,2) NOT NULL,
    status text DEFAULT 'pending'::text,
    due_date timestamp with time zone NOT NULL,
    paid_at timestamp with time zone,
    payment_method character varying(50),
    payment_reference character varying(100),
    payment_notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT vendor_cod_debts_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'paid'::text, 'overdue'::text])))
);


ALTER TABLE public.vendor_cod_debts OWNER TO postgres;

--
-- Name: vendor_commission_payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_commission_payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    debt_id uuid NOT NULL,
    order_id uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    payment_method character varying(50) NOT NULL,
    payment_reference character varying(100),
    status text DEFAULT 'completed'::text,
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT vendor_commission_payments_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'completed'::text, 'failed'::text])))
);


ALTER TABLE public.vendor_commission_payments OWNER TO postgres;

--
-- Name: vendor_notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    store_id uuid,
    type character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    data json,
    resource_type character varying(50),
    resource_id uuid,
    action_url character varying(500),
    priority text DEFAULT 'medium'::text,
    status text DEFAULT 'unread'::text,
    sent_push boolean DEFAULT false,
    sent_email boolean DEFAULT false,
    sent_sms boolean DEFAULT false,
    read_at timestamp with time zone,
    archived_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    expires_at timestamp with time zone,
    CONSTRAINT vendor_notifications_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'urgent'::text]))),
    CONSTRAINT vendor_notifications_status_check CHECK ((status = ANY (ARRAY['unread'::text, 'read'::text, 'archived'::text])))
);


ALTER TABLE public.vendor_notifications OWNER TO postgres;

--
-- Name: vendor_payment_methods; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_payment_methods (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    method_type text NOT NULL,
    account_name character varying(255),
    account_number character varying(100),
    bank_name character varying(255),
    bank_code character varying(50),
    mobile_number character varying(20),
    mobile_operator character varying(50),
    paypal_email character varying(255),
    wallet_address character varying(255),
    wallet_type character varying(50),
    additional_details json,
    is_verified boolean DEFAULT false,
    verified_at timestamp with time zone,
    verified_by uuid,
    status text DEFAULT 'pending_verification'::text,
    is_default boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT vendor_payment_methods_method_type_check CHECK ((method_type = ANY (ARRAY['bank_account'::text, 'mobile_money'::text, 'paypal'::text, 'crypto_wallet'::text, 'other'::text]))),
    CONSTRAINT vendor_payment_methods_status_check CHECK ((status = ANY (ARRAY['active'::text, 'inactive'::text, 'pending_verification'::text])))
);


ALTER TABLE public.vendor_payment_methods OWNER TO postgres;

--
-- Name: COLUMN vendor_payment_methods.account_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.account_name IS 'Nom du compte';


--
-- Name: COLUMN vendor_payment_methods.account_number; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.account_number IS 'Numéro de compte';


--
-- Name: COLUMN vendor_payment_methods.bank_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.bank_name IS 'Nom de la banque (pour bank_account)';


--
-- Name: COLUMN vendor_payment_methods.bank_code; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.bank_code IS 'Code banque';


--
-- Name: COLUMN vendor_payment_methods.mobile_number; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.mobile_number IS 'Numéro mobile (pour mobile_money)';


--
-- Name: COLUMN vendor_payment_methods.mobile_operator; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.mobile_operator IS 'Opérateur: tmoney, flooz, orange, mtn, moov';


--
-- Name: COLUMN vendor_payment_methods.paypal_email; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.paypal_email IS 'Email PayPal';


--
-- Name: COLUMN vendor_payment_methods.wallet_address; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.wallet_address IS 'Adresse wallet crypto';


--
-- Name: COLUMN vendor_payment_methods.wallet_type; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.wallet_type IS 'Type: bitcoin, ethereum, etc.';


--
-- Name: COLUMN vendor_payment_methods.additional_details; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.additional_details IS 'Détails supplémentaires selon le type';


--
-- Name: COLUMN vendor_payment_methods.is_default; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payment_methods.is_default IS 'Méthode par défaut pour retraits';


--
-- Name: vendor_payment_obligations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_payment_obligations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    order_id uuid NOT NULL,
    total_collected numeric(10,2) NOT NULL,
    platform_share numeric(10,2) NOT NULL,
    vendor_share numeric(10,2) NOT NULL,
    amount_to_remit numeric(10,2) NOT NULL,
    status text DEFAULT 'pending'::text,
    due_date timestamp with time zone NOT NULL,
    paid_at timestamp with time zone,
    overdue_since timestamp with time zone,
    payment_method character varying(50),
    payment_reference character varying(255),
    payment_proof text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT vendor_payment_obligations_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'paid'::text, 'overdue'::text, 'cancelled'::text])))
);


ALTER TABLE public.vendor_payment_obligations OWNER TO postgres;

--
-- Name: vendor_payouts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_payouts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    amount numeric(12,2) NOT NULL,
    currency character varying(3) DEFAULT 'FCFA'::character varying,
    fee numeric(12,2) DEFAULT '0'::numeric,
    net_amount numeric(12,2) NOT NULL,
    payment_method character varying(50) NOT NULL,
    payment_details json NOT NULL,
    status text DEFAULT 'pending'::text,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    rejection_reason text,
    admin_notes text,
    transaction_reference character varying(255),
    processed_at timestamp with time zone,
    completed_at timestamp with time zone,
    request_notes text,
    requested_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT vendor_payouts_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'processing'::text, 'approved'::text, 'rejected'::text, 'completed'::text, 'failed'::text, 'cancelled'::text])))
);


ALTER TABLE public.vendor_payouts OWNER TO postgres;

--
-- Name: COLUMN vendor_payouts.amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.amount IS 'Montant du retrait';


--
-- Name: COLUMN vendor_payouts.currency; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.currency IS 'Devise';


--
-- Name: COLUMN vendor_payouts.fee; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.fee IS 'Frais de retrait';


--
-- Name: COLUMN vendor_payouts.net_amount; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.net_amount IS 'Montant net après frais';


--
-- Name: COLUMN vendor_payouts.payment_method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.payment_method IS 'bank_transfer, mobile_money, etc.';


--
-- Name: COLUMN vendor_payouts.payment_details; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.payment_details IS 'Détails: compte bancaire, numéro mobile money, etc.';


--
-- Name: COLUMN vendor_payouts.reviewed_by; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.reviewed_by IS 'Admin qui a approuvé/rejeté';


--
-- Name: COLUMN vendor_payouts.rejection_reason; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.rejection_reason IS 'Raison du rejet si applicable';


--
-- Name: COLUMN vendor_payouts.admin_notes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.admin_notes IS 'Notes internes admin';


--
-- Name: COLUMN vendor_payouts.transaction_reference; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.transaction_reference IS 'Référence transaction externe';


--
-- Name: COLUMN vendor_payouts.processed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.processed_at IS 'Date de traitement effectif';


--
-- Name: COLUMN vendor_payouts.completed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.completed_at IS 'Date de complétion';


--
-- Name: COLUMN vendor_payouts.request_notes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_payouts.request_notes IS 'Notes du vendeur sur la demande';


--
-- Name: vendor_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    business_name character varying(255) NOT NULL,
    business_description text,
    business_type text NOT NULL,
    tax_id character varying(100),
    registration_number character varying(100),
    email character varying(255) NOT NULL,
    phone character varying(20) NOT NULL,
    whatsapp character varying(20),
    website character varying(255),
    country character varying(100) DEFAULT 'TG'::character varying,
    city character varying(100) NOT NULL,
    address text NOT NULL,
    postal_code character varying(20),
    documents json,
    status text DEFAULT 'pending'::text,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    rejection_reason text,
    admin_notes text,
    info_requested_message text,
    employee_count integer,
    estimated_monthly_sales numeric(12,2),
    product_categories text,
    has_physical_store boolean DEFAULT false,
    experience_description text,
    preferred_plan character varying(50) DEFAULT 'basic'::character varying,
    submitted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT vendor_requests_business_type_check CHECK ((business_type = ANY (ARRAY['individual'::text, 'company'::text, 'cooperative'::text, 'association'::text]))),
    CONSTRAINT vendor_requests_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'under_review'::text, 'approved'::text, 'rejected'::text, 'info_requested'::text])))
);


ALTER TABLE public.vendor_requests OWNER TO postgres;

--
-- Name: COLUMN vendor_requests.documents; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_requests.documents IS 'URLs des documents soumis: idCard, proofOfAddress, businessCertificate, etc.';


--
-- Name: vendor_sanctions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendor_sanctions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vendor_id uuid NOT NULL,
    type text NOT NULL,
    severity integer DEFAULT 1 NOT NULL,
    reason_category character varying(100),
    reason text NOT NULL,
    details text,
    evidence json,
    duration_days integer,
    effective_from timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    effective_until timestamp with time zone,
    status text DEFAULT 'active'::text,
    issued_by uuid NOT NULL,
    lifted_at timestamp with time zone,
    lifted_by uuid,
    lift_reason text,
    appeal_submitted boolean DEFAULT false,
    appeal_submitted_at timestamp with time zone,
    appeal_message text,
    appeal_status text,
    appeal_resolved_at timestamp with time zone,
    appeal_resolved_by uuid,
    appeal_resolution_message text,
    products_hidden boolean DEFAULT false,
    orders_blocked boolean DEFAULT false,
    withdrawals_blocked boolean DEFAULT false,
    vendor_notified boolean DEFAULT false,
    vendor_notified_at timestamp with time zone,
    email_sent boolean DEFAULT false,
    related_order_id uuid,
    related_product_id uuid,
    related_review_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT vendor_sanctions_appeal_status_check CHECK ((appeal_status = ANY (ARRAY['pending'::text, 'accepted'::text, 'rejected'::text]))),
    CONSTRAINT vendor_sanctions_status_check CHECK ((status = ANY (ARRAY['active'::text, 'lifted'::text, 'expired'::text, 'appealed'::text]))),
    CONSTRAINT vendor_sanctions_type_check CHECK ((type = ANY (ARRAY['warning'::text, 'suspension'::text, 'ban'::text, 'unbanned'::text])))
);


ALTER TABLE public.vendor_sanctions OWNER TO postgres;

--
-- Name: COLUMN vendor_sanctions.severity; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_sanctions.severity IS '1-5';


--
-- Name: COLUMN vendor_sanctions.reason_category; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_sanctions.reason_category IS 'fraud, policy_violation, poor_service, etc.';


--
-- Name: COLUMN vendor_sanctions.evidence; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_sanctions.evidence IS 'URLs de preuves (screenshots, logs, etc.)';


--
-- Name: COLUMN vendor_sanctions.duration_days; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_sanctions.duration_days IS 'Durée en jours pour suspension';


--
-- Name: COLUMN vendor_sanctions.products_hidden; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_sanctions.products_hidden IS 'Produits cachés pendant la sanction';


--
-- Name: COLUMN vendor_sanctions.orders_blocked; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_sanctions.orders_blocked IS 'Commandes bloquées';


--
-- Name: COLUMN vendor_sanctions.withdrawals_blocked; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendor_sanctions.withdrawals_blocked IS 'Retraits bloqués';


--
-- Name: vendors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vendors (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    store_id uuid,
    vendor_request_id uuid,
    business_name character varying(255) NOT NULL,
    business_type text NOT NULL,
    tax_id character varying(100),
    registration_number character varying(100),
    status text DEFAULT 'active'::text,
    is_verified boolean DEFAULT false,
    verified_at timestamp with time zone,
    verified_by uuid,
    subscription_plan text DEFAULT 'free'::text,
    subscription_expires_at timestamp with time zone,
    commission_rate numeric(5,2) DEFAULT '10'::numeric,
    total_sales numeric(12,2) DEFAULT '0'::numeric,
    total_orders integer DEFAULT 0,
    total_products integer DEFAULT 0,
    total_customers integer DEFAULT 0,
    average_rating numeric(3,2) DEFAULT '0'::numeric,
    total_reviews integer DEFAULT 0,
    current_balance numeric(12,2) DEFAULT '0'::numeric,
    pending_balance numeric(12,2) DEFAULT '0'::numeric,
    total_withdrawn numeric(12,2) DEFAULT '0'::numeric,
    payout_method character varying(50),
    payout_details json,
    payout_frequency_days integer DEFAULT 7,
    warnings_count integer DEFAULT 0,
    suspensions_count integer DEFAULT 0,
    last_warning_at timestamp with time zone,
    suspended_until timestamp with time zone,
    suspension_reason text,
    approved_by uuid,
    approved_at timestamp with time zone,
    auto_approve_products boolean DEFAULT false,
    notifications_enabled boolean DEFAULT true,
    notification_preferences json,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    last_active_at timestamp with time zone,
    CONSTRAINT vendors_business_type_check CHECK ((business_type = ANY (ARRAY['individual'::text, 'company'::text, 'cooperative'::text, 'association'::text]))),
    CONSTRAINT vendors_status_check CHECK ((status = ANY (ARRAY['active'::text, 'inactive'::text, 'suspended'::text, 'banned'::text, 'pending_closure'::text]))),
    CONSTRAINT vendors_subscription_plan_check CHECK ((subscription_plan = ANY (ARRAY['free'::text, 'basic'::text, 'premium'::text, 'enterprise'::text])))
);


ALTER TABLE public.vendors OWNER TO postgres;

--
-- Name: COLUMN vendors.commission_rate; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendors.commission_rate IS '% de commission plateforme';


--
-- Name: COLUMN vendors.current_balance; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendors.current_balance IS 'Solde disponible pour retrait';


--
-- Name: COLUMN vendors.pending_balance; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendors.pending_balance IS 'Revenus en attente de validation';


--
-- Name: COLUMN vendors.total_withdrawn; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendors.total_withdrawn IS 'Total retiré';


--
-- Name: COLUMN vendors.payout_method; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendors.payout_method IS 'mobile_money, bank_transfer, etc.';


--
-- Name: COLUMN vendors.payout_details; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendors.payout_details IS 'Coordonnées de paiement (numéro, IBAN, etc.)';


--
-- Name: COLUMN vendors.payout_frequency_days; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.vendors.payout_frequency_days IS 'Fréquence de paiement en jours';


--
-- Name: webhook_deliveries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.webhook_deliveries (
    id integer NOT NULL,
    webhook_id uuid,
    event_type character varying(255) NOT NULL,
    payload json,
    response_status integer DEFAULT 0,
    response_body text,
    success boolean DEFAULT false,
    delivered_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.webhook_deliveries OWNER TO postgres;

--
-- Name: webhook_deliveries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.webhook_deliveries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.webhook_deliveries_id_seq OWNER TO postgres;

--
-- Name: webhook_deliveries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.webhook_deliveries_id_seq OWNED BY public.webhook_deliveries.id;


--
-- Name: webhooks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.webhooks (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    url character varying(255) NOT NULL,
    events json NOT NULL,
    secret character varying(255) NOT NULL,
    headers json DEFAULT '{}'::json,
    is_active boolean DEFAULT true,
    created_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.webhooks OWNER TO postgres;

--
-- Name: wishlist_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wishlist_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    deleted_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.wishlist_items OWNER TO postgres;

--
-- Name: api_keys id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_keys ALTER COLUMN id SET DEFAULT nextval('public.api_keys_id_seq'::regclass);


--
-- Name: knex_migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knex_migrations ALTER COLUMN id SET DEFAULT nextval('public.knex_migrations_id_seq'::regclass);


--
-- Name: knex_migrations_lock index; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knex_migrations_lock ALTER COLUMN index SET DEFAULT nextval('public.knex_migrations_lock_index_seq'::regclass);


--
-- Name: product_attribute_options id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_attribute_options ALTER COLUMN id SET DEFAULT nextval('public.product_attribute_options_id_seq'::regclass);


--
-- Name: vendor_applications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_applications ALTER COLUMN id SET DEFAULT nextval('public.vendor_applications_id_seq'::regclass);


--
-- Name: webhook_deliveries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_deliveries ALTER COLUMN id SET DEFAULT nextval('public.webhook_deliveries_id_seq'::regclass);


--
-- Data for Name: api_keys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.api_keys (id, name, key, permissions, user_id, is_active, last_used_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: banners; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.banners (id, name, description, title, subtitle, button_text, button_link, image_url, mobile_image_url, tablet_image_url, "position", sort_order, target_audience, display_rules, start_date, end_date, display_schedule, is_active, click_count, view_count, ctr, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: blog_posts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.blog_posts (id, title, slug, excerpt, content, content_text, featured_image, images, author_id, category, tags, meta_title, meta_description, meta_keywords, status, published_at, scheduled_at, views_count, likes_count, comments_count, shares_count, is_featured, allow_comments, reading_time_minutes, created_at, updated_at, deleted_at) FROM stdin;
519e471c-14d5-4c39-a8c2-0f01b7995fd1	Les tendances wax de la saison	les-tendances-wax-de-la-saison	Decouvrez les motifs wax incontournables cette saison.	Le tissu wax revient en force cette saison avec des motifs geometriques audacieux et des couleurs vives. Nos createurs togolais revisitent les classiques...	\N	\N	\N	569070b6-5cd2-443c-9c11-51b332d76610	tendances	[]	\N	\N	\N	published	2026-08-20 05:03:19.928035+00	\N	0	0	0	0	f	t	\N	2026-08-20 05:03:19.928035+00	2026-08-20 05:03:19.928035+00	\N
\.


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cart_items (id, user_id, product_id, quantity, created_at, updated_at, deleted_at, selected_color, selected_size) FROM stdin;
bc7b98aa-cf3a-4b6b-b8d4-c991887151ed	9ad55a48-4118-47a7-b08f-e92f8a9f1043	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	8	2026-08-10 05:11:39.347393+00	2026-08-10 05:21:06.817062+00	\N	\N	\N
47df85e5-a556-4610-a84a-03c141fbb2cc	aad7da1e-3331-45fd-a3ec-28566e36537f	53e64813-f2e4-4bd8-91e5-af3ba692cf81	1	2026-08-18 13:19:10.303281+00	2026-08-18 13:19:10.303281+00	\N	\N	\N
4e7e60b8-79ba-49f7-94b9-0436836f42f7	09385b79-fc00-4648-b4d4-ae44bacc917a	1afcc04d-571a-4317-bdb5-6051e92f8e3e	1	2026-08-11 22:17:14.876578+00	2026-08-11 22:17:14.876578+00	2026-08-20 04:29:00.726142+00	\N	\N
4d11e48a-1d2c-450b-8e21-e4e478dae7cd	09385b79-fc00-4648-b4d4-ae44bacc917a	7c1d6e82-eae7-452c-961c-5adfd3bdc373	1	2026-08-11 22:17:12.749516+00	2026-08-11 22:17:12.749516+00	2026-08-20 04:29:00.726142+00	\N	\N
dc8ebe97-b368-475f-a7b8-f60a87f634c0	09385b79-fc00-4648-b4d4-ae44bacc917a	b883467d-9af5-46a7-9ee8-e7ee5687ddf1	1	2026-08-11 22:17:17.680782+00	2026-08-11 22:17:17.680782+00	2026-08-20 04:29:00.726142+00	\N	\N
87c1187b-a58d-40dc-9a76-1bc5c5f01bd7	09385b79-fc00-4648-b4d4-ae44bacc917a	c51e9a23-5658-45bb-8c5d-5beb080d7571	1	2026-08-11 22:17:43.897569+00	2026-08-11 22:17:43.897569+00	2026-08-20 04:29:00.726142+00	\N	\N
f63f034c-7825-4e65-80f2-ddbc9de05ba2	09385b79-fc00-4648-b4d4-ae44bacc917a	90265767-01d0-4c51-be96-fdeb256b45c9	1	2026-08-11 22:17:42.240068+00	2026-08-11 22:17:42.240068+00	2026-08-20 04:29:00.726142+00	\N	\N
1f5abc88-d413-475a-b36e-1a048b8b235c	09385b79-fc00-4648-b4d4-ae44bacc917a	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	3	2026-07-29 17:35:38.23796+00	2026-08-11 22:17:08.216191+00	2026-08-20 04:29:00.726142+00	\N	\N
881b4db3-3483-4057-97f2-e7955f5edccf	09385b79-fc00-4648-b4d4-ae44bacc917a	f4d2a23e-33de-4197-afcc-8883b2f93865	1	2026-08-18 13:59:07.33722+00	2026-08-20 04:28:30.775692+00	2026-08-20 04:29:00.726142+00	\N	\N
e5a77bf6-84bb-4203-8555-a2040b4ec066	d0347700-fecb-4416-8100-0f345271a171	a40d18c7-56e2-491b-ac1f-e3614a4a61a3	3	2026-08-20 08:26:48.854018+00	2026-08-20 08:27:07.494081+00	2026-08-20 08:29:33.116049+00	\N	\N
6b74b115-f3db-454a-b467-0c4fed96d22a	d0347700-fecb-4416-8100-0f345271a171	f4d2a23e-33de-4197-afcc-8883b2f93865	2	2026-08-20 08:47:09.325569+00	2026-08-20 08:47:30.50229+00	\N	\N	\N
3472ebf0-9a57-498e-8a27-ec3fac42d3c8	d0347700-fecb-4416-8100-0f345271a171	7c1d6e82-eae7-452c-961c-5adfd3bdc373	1	2026-08-20 08:49:17.022456+00	2026-08-20 08:49:17.022456+00	\N	\N	\N
66fa42cf-b898-4e8b-aa1e-5b77faae08ec	d0347700-fecb-4416-8100-0f345271a171	08cf8538-0677-458f-a8d0-db0467872024	1	2026-08-20 08:49:20.572824+00	2026-08-20 08:49:20.572824+00	\N	\N	\N
666d668d-79fc-4aec-940e-0027acdaa1e7	d0347700-fecb-4416-8100-0f345271a171	90265767-01d0-4c51-be96-fdeb256b45c9	1	2026-08-20 08:49:23.182016+00	2026-08-20 08:49:23.182016+00	\N	\N	\N
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (id, name, slug, description, image_url, icon, parent_id, level, path, sort_order, is_active, featured, show_in_menu, meta_title, meta_description, meta_keywords, translations, products_count, views_count, store_id, tenant_id, created_at, updated_at, deleted_at, created_by, updated_by, deleted_by) FROM stdin;
22222222-2222-2222-2222-222222222222	Vêtements Hommes	vetements-hommes	Collection de vêtements traditionnels et contemporains pour hommes	/uploads/categories/hommes.jpg	male	\N	0	2	2	t	t	t	Vêtements Hommes - Mode Africaine Authentique	Explorez notre sélection de vêtements africains pour hommes: dashiki, agbada, complets traditionnels.	["vêtements hommes","dashiki","agbada","complet africain"]	{"fr":{"name":"Vêtements Hommes","description":"Collection de vêtements traditionnels et contemporains pour hommes"},"en":{"name":"Men's Clothing","description":"Collection of traditional and contemporary men's clothing"}}	0	0	\N	\N	2026-07-28 11:38:09.818881+00	2026-07-28 11:38:09.818881+00	\N	\N	\N	\N
33333333-3333-3333-3333-333333333333	Enfants	enfants	Vêtements traditionnels africains pour enfants et bébés	/uploads/categories/enfants.jpg	child	\N	0	3	3	t	t	t	Vêtements Enfants - Mode Africaine	Collection adorable de vêtements africains pour enfants et bébés.	["vêtements enfants","bébé","mode africaine enfant"]	\N	0	0	\N	\N	2026-07-28 11:38:09.818881+00	2026-07-28 11:38:09.818881+00	\N	\N	\N	\N
44444444-4444-4444-4444-444444444444	Accessoires	accessoires	Bijoux, sacs, chaussures et accessoires de mode africaine	/uploads/categories/accessoires.jpg	accessories	\N	0	4	4	t	t	t	Accessoires Africains - Bijoux et Maroquinerie	Complétez votre style avec nos accessoires authentiques: bijoux, sacs, foulards...	["accessoires","bijoux africains","sacs","foulards"]	\N	0	0	\N	\N	2026-07-28 11:38:09.818881+00	2026-07-28 11:38:09.818881+00	\N	\N	\N	\N
55555555-5555-5555-5555-555555555555	Tissus et Textiles	tissus-textiles	Tissus wax, kente, bogolan et autres textiles africains authentiques	/uploads/categories/tissus.jpg	fabric	\N	0	5	5	t	t	t	Tissus Africains - Wax, Kente, Bogolan	Découvrez notre sélection de tissus africains authentiques pour vos créations.	["tissus africains","wax","kente","bogolan","textile"]	\N	0	0	\N	\N	2026-07-28 11:38:09.818881+00	2026-07-28 11:38:09.818881+00	\N	\N	\N	\N
66666666-6666-6666-6666-666666666666	Chaussures	chaussures	Sandales, baskets, escarpins et chaussures artisanales africaines	/uploads/categories/chaussures.jpg	shoe	\N	0	6	6	t	t	t	Chaussures Africaines - Sandales, Baskets, Escarpins	Découvrez notre collection de chaussures africaines: sandales, baskets, escarpins et mocassins artisanaux.	["chaussures","sandales","baskets","escarpins","mocassins"]	{"fr":{"name":"Chaussures","description":"Sandales, baskets, escarpins et chaussures artisanales africaines"},"en":{"name":"Shoes","description":"Sandals, sneakers, heels and handcrafted African footwear"}}	0	0	\N	\N	2026-07-28 11:38:09.818881+00	2026-07-28 11:38:09.818881+00	\N	\N	\N	\N
0997a356-aa7d-488a-8489-98a4bee6026e	Robes	robes	Robes traditionnelles et modernes en tissus africains	/uploads/categories/robes.jpg	\N	11111111-1111-1111-1111-111111111111	1	1.1	1	t	f	t	\N	\N	\N	\N	2	0	\N	\N	2026-07-28 11:38:09.822642+00	2026-07-28 11:38:09.822642+00	\N	\N	\N	\N
59af1496-d741-4ddd-a683-e07d51f46d15	Boubous & Caftans	boubous-caftans	Boubous élégants et caftans traditionnels pour femmes	/uploads/categories/boubous.jpg	\N	11111111-1111-1111-1111-111111111111	1	1.2	2	t	f	t	\N	\N	\N	\N	1	0	\N	\N	2026-07-28 11:38:09.822642+00	2026-07-28 11:38:09.822642+00	\N	\N	\N	\N
07e0cbca-5465-4618-89f3-15193b2a9014	Ensembles & Complets	ensembles-complets	Ensembles coordonnés et complets femmes en wax et autres tissus	/uploads/categories/ensembles-femmes.jpg	\N	11111111-1111-1111-1111-111111111111	1	1.3	3	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.822642+00	2026-07-28 11:38:09.822642+00	\N	\N	\N	\N
f5c92e3f-ebe8-431c-bf62-95b9352da735	Hauts & Blouses	hauts-blouses	Tops, chemisiers et blouses en tissus africains	/uploads/categories/hauts.jpg	\N	11111111-1111-1111-1111-111111111111	1	1.4	4	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.822642+00	2026-07-28 11:38:09.822642+00	\N	\N	\N	\N
af158fc7-3f5e-420d-a660-b422f3d8934c	Jupes & Pagnes	jupes-pagnes	Jupes traditionnelles et pagnes assortis	/uploads/categories/jupes.jpg	\N	11111111-1111-1111-1111-111111111111	1	1.5	5	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.822642+00	2026-07-28 11:38:09.822642+00	\N	\N	\N	\N
8539879a-8c8c-4291-98fe-92bafe33903b	Dashiki	dashiki	Dashikis authentiques et modernes pour hommes	/uploads/categories/dashiki.jpg	\N	22222222-2222-2222-2222-222222222222	1	2.1	1	t	f	t	\N	\N	\N	\N	2	0	\N	\N	2026-07-28 11:38:09.828726+00	2026-07-28 11:38:09.828726+00	\N	\N	\N	\N
fc47c42c-1480-40a4-a3cc-97c28da36de3	Agbada & Grands Boubous	agbada-grands-boubous	Agbadas élégants et grands boubous traditionnels	/uploads/categories/agbada.jpg	\N	22222222-2222-2222-2222-222222222222	1	2.2	2	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.828726+00	2026-07-28 11:38:09.828726+00	\N	\N	\N	\N
428ff990-de0e-4fa5-adcf-5d2d7db3b556	Complets Traditionnels	complets-traditionnels	Complets et ensembles traditionnels pour hommes	/uploads/categories/complets-hommes.jpg	\N	22222222-2222-2222-2222-222222222222	1	2.3	3	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.828726+00	2026-07-28 11:38:09.828726+00	\N	\N	\N	\N
9e1d9e74-51e6-4692-83a0-7c727a20772c	Bijoux	bijoux	Bijoux artisanaux africains authentiques	/uploads/categories/bijoux.jpg	\N	44444444-4444-4444-4444-444444444444	1	4.1	1	t	f	t	\N	\N	\N	\N	1	0	\N	\N	2026-07-28 11:38:09.831892+00	2026-07-28 11:38:09.831892+00	\N	\N	\N	\N
19f35f2d-d7cc-423a-a14d-6510c368b757	Sacs & Maroquinerie	sacs-maroquinerie	Sacs, pochettes et articles de maroquinerie africaine	/uploads/categories/sacs.jpg	\N	44444444-4444-4444-4444-444444444444	1	4.2	2	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.831892+00	2026-07-28 11:38:09.831892+00	\N	\N	\N	\N
f9aea9fb-80e0-4ee6-9e68-9d30158a3ce0	Foulards & Châles	foulards-chales	Foulards, châles et étoles en tissus africains	/uploads/categories/foulards.jpg	\N	44444444-4444-4444-4444-444444444444	1	4.3	3	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.831892+00	2026-07-28 11:38:09.831892+00	\N	\N	\N	\N
497c83c5-25d4-4ccd-a742-cd29bdf82b45	Filles	filles	Vêtements traditionnels et modernes pour filles	/uploads/categories/filles.jpg	\N	33333333-3333-3333-3333-333333333333	1	3.1	1	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.836249+00	2026-07-28 11:38:09.836249+00	\N	\N	\N	\N
02a83f06-dd28-4a8c-b0fd-6fac3844e34e	Garçons	garcons	Vêtements traditionnels et modernes pour garçons	/uploads/categories/garcons.jpg	\N	33333333-3333-3333-3333-333333333333	1	3.2	2	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.836249+00	2026-07-28 11:38:09.836249+00	\N	\N	\N	\N
d6a427e8-f319-4699-a4b5-1d260830ca2d	Bébés	bebes	Vêtements et tenues pour bébés en tissus africains	/uploads/categories/bebes.jpg	\N	33333333-3333-3333-3333-333333333333	1	3.3	3	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.836249+00	2026-07-28 11:38:09.836249+00	\N	\N	\N	\N
8b31e677-4190-4220-9a68-f2a5876c610c	Tissus Wax	tissus-wax	Tissus wax authentiques de diverses origines	/uploads/categories/wax.jpg	\N	55555555-5555-5555-5555-555555555555	1	5.1	1	t	f	t	\N	\N	\N	\N	2	0	\N	\N	2026-07-28 11:38:09.841026+00	2026-07-28 11:38:09.841026+00	\N	\N	\N	\N
99530a7c-4327-4a3f-8d60-5e66b3053748	Kente	kente	Tissus Kente traditionnels du Ghana	/uploads/categories/kente.jpg	\N	55555555-5555-5555-5555-555555555555	1	5.2	2	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.841026+00	2026-07-28 11:38:09.841026+00	\N	\N	\N	\N
cd661987-eb1a-4e14-981b-2183d5fb00de	Bogolan	bogolan	Tissus Bogolan (mudcloth) du Mali	/uploads/categories/bogolan.jpg	\N	55555555-5555-5555-5555-555555555555	1	5.3	3	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.841026+00	2026-07-28 11:38:09.841026+00	\N	\N	\N	\N
41fc38c4-685c-4abd-96fa-bf4d71083182	Sandales & Claquettes	sandales-claquettes	Sandales et claquettes artisanales en cuir et wax	/uploads/categories/sandales.jpg	\N	66666666-6666-6666-6666-666666666666	1	6.1	1	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.846898+00	2026-07-28 11:38:09.846898+00	\N	\N	\N	\N
d374a33d-1132-4fba-b560-794d66438bd5	Baskets & Sneakers	baskets-sneakers	Baskets et sneakers aux motifs africains	/uploads/categories/baskets.jpg	\N	66666666-6666-6666-6666-666666666666	1	6.2	2	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.846898+00	2026-07-28 11:38:09.846898+00	\N	\N	\N	\N
15bacd55-3b58-4900-a8d8-64f1ef080a97	Escarpins & Talons	escarpins-talons	Escarpins et chaussures à talons en tissus africains	/uploads/categories/escarpins.jpg	\N	66666666-6666-6666-6666-666666666666	1	6.3	3	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.846898+00	2026-07-28 11:38:09.846898+00	\N	\N	\N	\N
2cb9f0cc-9def-43ac-a4a0-b11876ed10eb	Mocassins & Ville	mocassins-ville	Mocassins et chaussures de ville pour hommes et femmes	/uploads/categories/mocassins.jpg	\N	66666666-6666-6666-6666-666666666666	1	6.4	4	t	f	t	\N	\N	\N	\N	0	0	\N	\N	2026-07-28 11:38:09.846898+00	2026-07-28 11:38:09.846898+00	\N	\N	\N	\N
11111111-1111-1111-1111-111111111111	Vêtements Femmes	vetements-femmes	Collection complète de vêtements traditionnels et modernes pour femmes	/uploads/categories/femmes.jpg	female	\N	0	1	1	t	t	t	Vêtements Femmes - Mode Africaine Authentique	Découvrez notre collection de vêtements traditionnels africains pour femmes: robes, boubous, ensembles en wax et plus encore.	["vêtements femmes","mode africaine","wax","boubou","robe traditionnelle"]	{"fr":{"name":"Vêtements Femmes","description":"Collection complète de vêtements traditionnels et modernes pour femmes"},"en":{"name":"Women's Clothing","description":"Complete collection of traditional and modern women's clothing"}}	0	0	\N	\N	2026-07-28 11:38:09.818881+00	2026-07-28 11:38:09.818881+00	\N	\N	\N	\N
\.


--
-- Data for Name: content_flags; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.content_flags (id, content_type, content_id, content_reference, reported_by, reason, description, evidence, status, reviewed_by, reviewed_at, review_notes, resolution_action, priority, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: conversation_typing; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.conversation_typing (id, conversation_id, user_id, last_typing_at) FROM stdin;
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.conversations (id, customer_id, vendor_id, product_id, status, priority, tags, customer_unread_count, vendor_unread_count, last_message_at, last_message_preview, created_at, updated_at) FROM stdin;
e6349811-e9d4-4519-8531-4f59263ec0b8	09385b79-fc00-4648-b4d4-ae44bacc917a	aad7da1e-3331-45fd-a3ec-28566e36537f	f4d2a23e-33de-4197-afcc-8883b2f93865	active	normal	[]	0	0	2026-08-18 15:39:06.569973+00	\N	2026-08-18 15:39:06.569973+00	2026-08-18 15:39:22.928329+00
6589f7c6-2cdc-4c55-b987-e0c1a282f01c	569070b6-5cd2-443c-9c11-51b332d76610	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	active	normal	[]	0	0	2026-08-20 05:14:03.520421+00	\N	2026-08-20 05:14:03.520421+00	2026-08-20 05:14:03.520421+00
efe79289-d7e0-4a37-9c25-f0e291413f12	bbd66507-5724-44b3-bda4-51c0ccff3b36	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	active	normal	[]	0	0	2026-08-20 05:14:50.444711+00	\N	2026-08-20 05:14:50.444711+00	2026-08-20 05:14:50.444711+00
\.


--
-- Data for Name: coupon_usage; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.coupon_usage (id, coupon_id, user_id, order_id, discount_amount, order_total, final_total, coupon_type, coupon_value, applied_to_items, tenant_id, used_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: coupons; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.coupons (id, code, name, description, type, value, max_discount_amount, min_order_amount, usage_limit, usage_limit_per_user, used_count, start_date, end_date, is_active, exclude_sale_items, first_order_only, allowed_user_roles, included_product_ids, excluded_product_ids, included_category_ids, excluded_category_ids, buy_x_quantity, get_y_quantity, get_y_product_id, shipping_zone_ids, created_by, tenant_id, created_at, updated_at) FROM stdin;
e4c2fe5b-e09c-4f47-b8de-1e48630af95a	AFRIK10	Promo Soutenance	Réduction de 10%	percentage	10.00	\N	0.00	100	1000	0	2026-08-01 00:00:00+00	2026-12-31 00:00:00+00	t	f	f	["user","customer","client"]	[]	[]	[]	[]	\N	\N	\N	[]	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-08-05 19:29:35.177643+00	2026-08-05 19:29:35.177643+00
\.


--
-- Data for Name: customer_segments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.customer_segments (id, name, description, type, criteria, is_active, customer_count, last_calculated_at, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: deep_link_clicks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deep_link_clicks (id, deep_link_id, user_id, ip_address, user_agent, platform, device_type, browser, os, country_code, city, referer_url, conversion, clicked_at) FROM stdin;
\.


--
-- Data for Name: deep_links; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deep_links (id, short_code, type, target_id, created_by, original_url, web_fallback_url, ios_fallback_url, android_fallback_url, utm_params, metadata, expires_at, is_active, click_count, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: device_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.device_tokens (id, user_id, token, token_type, device_id, platform, app_version, device_model, os_version, language, notifications_enabled, notification_preferences, last_active_at, timezone, location_data, is_active, failed_attempts, last_notification_sent, tenant_id, created_at, updated_at) FROM stdin;
2f9dcc1b-67d8-4a96-86e2-32ee30243a0c	bbd66507-5724-44b3-bda4-51c0ccff3b36	fcm_test_token_android_user1_1785238812252	fcm	android_device_001	android	1.0.0	Samsung Galaxy S21	Android 12	fr	t	{"orders":true,"promotions":true,"products":true,"general":true,"marketing":false}	2026-07-28 11:40:12.257653+00	Africa/Lome	{"country":"TG","city":"Lomé","latitude":6.1319,"longitude":1.2228}	t	0	\N	bbd66507-5724-44b3-bda4-51c0ccff3b36	2026-07-28 11:40:12.252+00	2026-07-28 11:40:12.252+00
b3b50d77-85f0-4264-ab70-ef40c3ac3abf	bbd66507-5724-44b3-bda4-51c0ccff3b36	fcm_test_token_ios_user1_1785238812252	fcm	ios_device_001	ios	1.0.0	iPhone 13	iOS 15.5	fr	t	{"orders":true,"promotions":true,"products":false,"general":true,"marketing":true}	2026-07-28 11:40:12.257653+00	Africa/Lome	{"country":"TG","city":"Lomé","latitude":6.1319,"longitude":1.2228}	t	0	\N	bbd66507-5724-44b3-bda4-51c0ccff3b36	2026-07-28 11:40:12.252+00	2026-07-28 11:40:12.252+00
32b32602-55af-4d84-ad79-984506107470	630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	onesignal_test_token_web_user2_1785238812252	onesignal	web_device_002	web	1.0.0	Chrome Browser	Windows 11	en	t	{"orders":true,"promotions":false,"products":true,"general":true,"marketing":false}	2026-07-28 11:40:12.257653+00	Africa/Abidjan	{"country":"CI","city":"Abidjan","latitude":5.3364,"longitude":-4.0267}	t	0	\N	630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	2026-07-28 11:40:12.252+00	2026-07-28 11:40:12.252+00
91a8cd9a-efd7-4078-8f50-5ca29fe598f5	d3040047-6d55-46af-8b3e-6219b2ccae2e	fcm_test_token_android_user3_1785238812252	fcm	android_device_003	android	1.0.1	Google Pixel 6	Android 13	fr	f	{"orders":false,"promotions":false,"products":false,"general":false,"marketing":false}	2026-07-28 11:40:12.257653+00	Africa/Dakar	{"country":"SN","city":"Dakar","latitude":14.6928,"longitude":-17.4467}	f	0	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e	2026-07-28 11:40:12.252+00	2026-07-28 11:40:12.252+00
\.


--
-- Data for Name: email_analytics; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_analytics (id, campaign_id, user_id, email, event_type, event_timestamp, link_url, user_agent, ip_address, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: email_campaigns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_campaigns (id, name, subject, content_html, content_text, template_id, status, type, target_segments, target_users, scheduled_at, sent_at, total_recipients, sent_count, delivered_count, opened_count, clicked_count, bounced_count, unsubscribed_count, analytics_data, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: email_otp_codes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_otp_codes (id, user_id, code, type, is_used, is_expired, expires_at, used_at, ip_address, user_agent, attempts, last_attempt_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: email_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_templates (id, name, description, category, html_content, text_content, variables, preview_image, is_default, is_active, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: exchange_rates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.exchange_rates (id, from_currency, to_currency, rate, inverse_rate, source, fetched_at, expires_at, is_active, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: featured_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.featured_items (id, item_type, item_id, item_reference, title, description, image_url, link_url, section, "position", sort_order, start_date, end_date, is_active, click_count, view_count, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: knex_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.knex_migrations (id, name, batch, migration_time) FROM stdin;
1	20250926134023_create_users_table.js	1	2026-07-28 11:36:54.214+00
2	20250926134322_002_create_stores_table.js	1	2026-07-28 11:36:54.26+00
3	20250926134330_003_create_categories_table.js	1	2026-07-28 11:36:54.285+00
4	20250926134338_004_create_products_table.js	1	2026-07-28 11:36:54.314+00
5	20250926135100_005_create_orders_table.js	1	2026-07-28 11:36:54.34+00
6	20250926135220_006_create_order_items_table.js	1	2026-07-28 11:36:54.36+00
7	20250926135349_007_create_payments_table.js	1	2026-07-28 11:36:54.397+00
8	20250926140611_008_create_reviews_tables_table.js	1	2026-07-28 11:36:54.442+00
9	20250927134500_009_create_tickets_table.js	1	2026-07-28 11:36:54.471+00
10	20250927134501_010_create_ticket_messages_table.js	1	2026-07-28 11:36:54.485+00
11	20250927140000_011_create_coupons_table.js	1	2026-07-28 11:36:54.501+00
12	20250927140001_012_create_coupon_usage_table.js	1	2026-07-28 11:36:54.522+00
13	20250927141000_013_create_device_tokens_table.js	1	2026-07-28 11:36:54.541+00
14	20250927141001_014_create_notifications_table.js	1	2026-07-28 11:36:54.587+00
15	20250927150000_009_create_webhooks_tables.js	1	2026-07-28 11:36:54.605+00
16	20250927150000_015_create_referrals_system.js	1	2026-07-28 11:36:54.659+00
17	20250927150001_016_create_exchange_rates.js	1	2026-07-28 11:36:54.672+00
18	20250927151000_010_create_api_keys_table.js	1	2026-07-28 11:36:54.682+00
19	20250927170000_017_create_email_otp_table.js	1	2026-07-28 11:36:54.695+00
20	20250927170001_018_create_security_logs_table.js	1	2026-07-28 11:36:54.709+00
21	20250927173500_019_create_scheduled_reports_table.js	1	2026-07-28 11:36:54.73+00
22	20250927173600_020_create_report_exports_table.js	1	2026-07-28 11:36:54.745+00
23	20250927180000_021_create_system_logs_table.js	1	2026-07-28 11:36:54.765+00
24	20250927185000_022_create_customer_segments_table.js	1	2026-07-28 11:36:54.78+00
25	20250927185100_023_create_email_campaigns_table.js	1	2026-07-28 11:36:54.802+00
26	20250927185200_024_create_email_templates_table.js	1	2026-07-28 11:36:54.816+00
27	20250927185300_025_create_email_analytics_table.js	1	2026-07-28 11:36:54.832+00
28	20250927185400_026_create_newsletter_subscriptions_table.js	1	2026-07-28 11:36:54.847+00
29	20250927190310_create_mobile_features_tables.js	1	2026-07-28 11:36:54.938+00
30	20250928000001_create_cart_and_wishlist_tables.js	1	2026-07-28 11:36:54.96+00
31	20250928000009_create_media_tables.js	1	2026-07-28 11:36:54.992+00
32	20250928000010_create_vendor_applications_table.js	1	2026-07-28 11:36:55.006+00
33	20250928000011_create_vendor_balance_transactions_table.js	1	2026-07-28 11:36:55.021+00
34	20250928000012_add_selected_color_size_to_cart.js	1	2026-07-28 11:36:55.025+00
35	20250928000013_fix_review_status_default.js	1	2026-07-28 11:36:55.027+00
36	20250928000014_add_vendor_id_to_products.js	1	2026-07-28 11:36:55.033+00
37	20251027182923_create_user_addresses_table.js	1	2026-07-28 11:36:55.043+00
38	20251109000001_create_vendor_requests_table.js	1	2026-07-28 11:36:55.06+00
39	20251109000002_create_vendors_table.js	1	2026-07-28 11:36:55.09+00
40	20251109000003_create_vendor_sanctions_table.js	1	2026-07-28 11:36:55.122+00
41	20251109000004_create_vendor_balances_table.js	1	2026-07-28 11:36:55.133+00
42	20251109000005_create_vendor_payouts_table.js	1	2026-07-28 11:36:55.15+00
43	20251109000006_create_vendor_payment_methods_table.js	1	2026-07-28 11:36:55.165+00
44	20251109000007_create_content_flags_table.js	1	2026-07-28 11:36:55.183+00
45	20251109000008_create_shipping_zones_table.js	1	2026-07-28 11:36:55.194+00
46	20251109000009_create_shipping_rates_table.js	1	2026-07-28 11:36:55.21+00
47	20251109000010_create_stock_movements_table.js	1	2026-07-28 11:36:55.227+00
48	20251109000011_create_loyalty_programs_table.js	1	2026-07-28 11:36:55.237+00
49	20251109000012_create_loyalty_tiers_table.js	1	2026-07-28 11:36:55.248+00
50	20251109000013_create_loyalty_rewards_table.js	1	2026-07-28 11:36:55.263+00
51	20251109000014_create_loyalty_memberships_table.js	1	2026-07-28 11:36:55.283+00
52	20251109000015_create_blog_posts_table.js	1	2026-07-28 11:36:55.301+00
53	20251109000016_create_featured_items_table.js	1	2026-07-28 11:36:55.315+00
54	20251109000017_create_banners_table.js	1	2026-07-28 11:36:55.329+00
55	20251109000018_create_payment_config_table.js	1	2026-07-28 11:36:55.342+00
56	20251109000019_create_platform_settings_table.js	1	2026-07-28 11:36:55.355+00
57	20251110000022_seed_appearance_settings.js	1	2026-07-28 11:36:55.36+00
58	20251112000001_create_vendor_notifications_table.js	1	2026-07-28 11:36:55.378+00
59	20251112000002_create_product_variants_table.js	1	2026-07-28 11:36:55.393+00
60	20251113000001_add_application_number_to_stores.js	1	2026-07-28 11:36:55.397+00
61	20251113000002_add_documents_to_stores.js	1	2026-07-28 11:36:55.398+00
62	20251116000001_create_conversations_table.js	1	2026-07-28 11:36:55.426+00
63	20251125000001_add_updated_at_to_wishlist.js	1	2026-07-28 11:36:55.428+00
64	20251125000001_create_order_status_history_table.js	1	2026-07-28 11:36:55.439+00
65	20251125000002_create_order_reviews_table.js	1	2026-07-28 11:36:55.459+00
66	20251127000001_remove_unique_constraint_product_reviews.js	1	2026-07-28 11:36:55.46+00
67	20251128000001_fix_review_status_default.js	1	2026-07-28 11:36:55.462+00
68	20251128133543_add_unique_constraint_product_reviews.js	1	2026-07-28 11:36:55.464+00
69	20251128142500_fix_unique_constraint_not_deferrable.js	1	2026-07-28 11:36:55.467+00
70	20251128143000_remove_unique_constraint_allow_multiple_reviews.js	1	2026-07-28 11:36:55.47+00
71	20251202101743_add_location_url_to_user_addresses.js	1	2026-07-28 11:36:55.472+00
72	20251204_create_cash_payment_tables.js	1	2026-07-28 11:36:55.497+00
73	20251204_create_cod_payment_tables.js	1	2026-07-28 11:36:55.524+00
74	20251204_create_messaging_tables.js	1	2026-07-28 11:36:55.538+00
75	20251205000001_create_review_reports_table.js	1	2026-07-28 11:36:55.568+00
76	20251206000001_add_delivery_confirmation_to_orders.js	1	2026-07-28 11:36:55.581+00
77	20251216_add_custom_carrier_to_orders.js	1	2026-07-28 11:36:55.583+00
78	20260611000001_add_payment_method_aliases.js	1	2026-07-28 11:36:55.588+00
79	20260702000001_harden_payment_constraints.js	1	2026-07-28 11:36:55.593+00
80	20260702000002_simplify_user_roles.js	1	2026-07-28 11:36:55.596+00
81	20260728000001_add_under_review_store_status.js	2	2026-07-29 15:42:57.532+00
82	20260729000001_create_product_attribute_options.js	2	2026-07-29 15:42:57.65+00
83	20260729000002_create_vendor_carriers.js	3	2026-07-29 19:05:50.05+00
84	20260729000003_add_vendor_id_to_shipping_zones.js	4	2026-07-29 20:30:26.171+00
85	20260730000001_add_transit_order_statuses.js	5	2026-07-30 00:18:07.319+00
86	20260820120000_create_knowledge_base_articles.js	6	2026-08-20 01:27:20.346+00
\.


--
-- Data for Name: knex_migrations_lock; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.knex_migrations_lock (index, is_locked) FROM stdin;
1	0
\.


--
-- Data for Name: knowledge_base_articles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.knowledge_base_articles (id, title, slug, category, excerpt, content, tags, is_published, views_count, helpful_count, sort_order, created_by, updated_by, created_at, updated_at, deleted_at) FROM stdin;
8491695b-80f1-46b2-91fa-d78101221043	Comment passer une commande ?	comment-passer-une-commande	commandes	1. Parcourez le catalogue et ajoutez vos articles au panier.\n2. Ouvrez le panier et cliquez sur Commander.\n3. Renseignez votre adresse de livraison.\n4. Choisissez votre moyen de paiement (Mobile Money	1. Parcourez le catalogue et ajoutez vos articles au panier.\n2. Ouvrez le panier et cliquez sur Commander.\n3. Renseignez votre adresse de livraison.\n4. Choisissez votre moyen de paiement (Mobile Money via FedaPay).\n5. Validez : vous recevez une confirmation par email.	[]	t	0	0	0	569070b6-5cd2-443c-9c11-51b332d76610	569070b6-5cd2-443c-9c11-51b332d76610	2026-08-20 02:25:08.643594+00	2026-08-20 02:27:52.633963+00	\N
7d866da0-37db-452b-a421-90b21e8ec739	Comment devenir vendeur ?	comment-devenir-vendeur	vendeurs	Cliquez sur Devenir vendeur, remplissez le formulaire de candidature avec vos documents (piece identite, enregistrement commercial), puis suivez l avancement depuis Suivre ma candidature. Un administr	Cliquez sur Devenir vendeur, remplissez le formulaire de candidature avec vos documents (piece identite, enregistrement commercial), puis suivez l avancement depuis Suivre ma candidature. Un administrateur valide votre boutique sous 48h.	[]	t	1	0	0	569070b6-5cd2-443c-9c11-51b332d76610	569070b6-5cd2-443c-9c11-51b332d76610	2026-08-20 02:25:08.679739+00	2026-08-20 02:27:52.695126+00	\N
\.


--
-- Data for Name: loyalty_memberships; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loyalty_memberships (id, user_id, program_id, current_tier_id, total_points, available_points, used_points, expired_points, total_spent, total_orders, total_rewards_redeemed, tier_upgraded_at, tier_expires_at, status, joined_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: loyalty_programs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loyalty_programs (id, name, description, slug, type, points_per_currency, currency_per_point, is_active, start_date, end_date, settings, min_points_to_redeem, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: loyalty_rewards; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loyalty_rewards (id, program_id, name, description, type, points_cost, cash_value, discount_percentage, discount_amount, product_id, reward_data, stock_quantity, usage_limit_per_user, valid_from, valid_until, is_active, sort_order, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: loyalty_tiers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loyalty_tiers (id, program_id, name, slug, description, level, min_points, min_spent, min_orders, discount_percentage, points_multiplier, benefits, color, icon, is_active, sort_order, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: marketing_campaigns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.marketing_campaigns (id, vendor_id, name, type, value, code, description, status, start_date, end_date, usage_limit, min_purchase, coupon_id, created_at, updated_at) FROM stdin;
5917ea07-c6fd-4794-a004-1780a3e97b68	07eae51f-0bc3-433f-9042-321af621ab3a	Promo Soutenance	percentage	10	AFRIK10	Réduction de 10%	active	2026-08-01 00:00:00+00	2026-12-31 00:00:00+00	100	0	e4c2fe5b-e09c-4f47-b8de-1e48630af95a	2026-08-05 19:29:35.18758+00	2026-08-05 19:29:35.18758+00
\.


--
-- Data for Name: media_access_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.media_access_logs (id, media_id, user_id, ip_address, user_agent, referer, size_accessed, accessed_at) FROM stdin;
\.


--
-- Data for Name: media_files; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.media_files (id, category, original_name, mime_type, file_size, width, height, variants, metadata, optimized, uploaded_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: media_processing_jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.media_processing_jobs (id, media_id, job_type, status, parameters, result, error_message, started_at, completed_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.messages (id, conversation_id, sender_id, sender_type, content, is_read, read_at, attachments, metadata, created_at, updated_at, deleted_at) FROM stdin;
6a99c8ac-4eb9-41c5-8a35-5baa98fe9d99	e6349811-e9d4-4519-8531-4f59263ec0b8	09385b79-fc00-4648-b4d4-ae44bacc917a	customer	j'ai recu le colis merci beaucoup	t	2026-08-18 15:39:14.888129+00	[]	{}	2026-08-18 15:39:06.623998+00	2026-08-18 15:39:06.623998+00	\N
2a4bfd1a-2c36-4c46-ba39-72b5b50d4188	e6349811-e9d4-4519-8531-4f59263ec0b8	aad7da1e-3331-45fd-a3ec-28566e36537f	vendor	merci a vous aussi	t	2026-08-18 15:39:27.061449+00	\N	{}	2026-08-18 15:39:22.910236+00	2026-08-18 15:39:22.910236+00	\N
65d79391-53d3-42e6-a113-895103866100	efe79289-d7e0-4a37-9c25-f0e291413f12	bbd66507-5724-44b3-bda4-51c0ccff3b36	customer	bonjour	t	2026-08-20 05:22:30.788768+00	[]	{}	2026-08-20 05:14:50.463316+00	2026-08-20 05:14:50.463316+00	\N
b456d0fc-21ec-4112-bc99-b8a3da8295d6	6589f7c6-2cdc-4c55-b987-e0c1a282f01c	569070b6-5cd2-443c-9c11-51b332d76610	customer	Bonjour, ceci est un message de l equipe AfrikMode. Bienvenue sur la plateforme !	t	2026-08-20 05:22:38.787001+00	[]	{}	2026-08-20 05:14:03.525483+00	2026-08-20 05:14:03.525483+00	\N
\.


--
-- Data for Name: mobile_user_preferences; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.mobile_user_preferences (user_id, push_notification_settings, offline_cache_preferences, deep_link_preferences, allow_analytics, auto_sync_enabled, cache_size_limit, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: newsletter_subscriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.newsletter_subscriptions (id, user_id, email, status, preferences, source, subscribed_at, unsubscribed_at, unsubscribe_reason, confirmation_token, is_confirmed, confirmed_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, user_id, device_token_id, type, title, body, data, category, priority, image_url, icon_url, sound, display_options, action_url, actions, scheduled_at, expires_at, is_scheduled, status, sent_at, delivered_at, read_at, delivery_details, clicked, clicked_at, click_count, interaction_data, target_criteria, campaign_id, batch_id, related_order_id, related_product_id, related_coupon_id, related_ticket_id, tenant_id, created_by, created_at, updated_at) FROM stdin;
f4d7cb3c-fcf4-495f-adcd-b64b70b8ae40	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	order_confirmed	🛍️ Commande confirmée !	Votre commande #ORD-001 d'un montant de 25000 FCFA a été confirmée.	{"orderId":"825144f1-9767-4adc-9852-7702f9d87f05","orderNumber":"ORD-001","totalAmount":25000}	order	high	\N	\N	default	{}	/orders/test-order-1	[]	\N	\N	f	delivered	2026-07-28 11:40:12.264+00	2026-07-28 11:40:12.264+00	\N	{"platform":"firebase","success":true}	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	2026-07-28 09:40:12.264+00	2026-07-28 09:40:12.264+00
68e1acb3-1364-4f8b-9cc2-3cfcc795850b	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	coupon_available	🎉 Nouveau coupon disponible !	Profitez de 15% de réduction avec le code WELCOME15. Valable jusqu'au 31/12/2024.	{"couponId":"c55ac0dc-1ab7-40e9-81d7-079028011120","code":"WELCOME15","discountValue":15}	promotion	high	/images/coupons/welcome15.png	/images/icons/coupon.png	promotion	{"showImage":true,"vibrate":true}	/coupons/welcome15	[{"id":"use_now","text":"Utiliser maintenant","url":"/shop?coupon=WELCOME15"}]	\N	2024-12-31 00:00:00+00	f	read	2026-07-27 11:40:12.264+00	2026-07-27 11:40:12.264+00	2026-07-27 12:40:12.264+00	{"platform":"firebase","success":true,"messageId":"fcm_msg_123456"}	t	\N	2	{"firstClickAt":"2026-07-27T12:40:12.264Z","lastClickAt":"2026-07-27T23:40:12.264Z"}	{}	welcome_campaign_2024	\N	\N	\N	\N	\N	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	2026-07-27 11:40:12.264+00	2026-07-27 23:40:12.264+00
fccd84bc-bbfd-4d34-99de-aa2019c62ffd	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	new_product	✨ Nouveau produit disponible !	Découvrez la nouvelle Robe Kente Premium à partir de 45000 FCFA. Nouvelle collection Mode Africaine.	{"productId":"a6c8e57f-d1ab-46de-b518-5b52efa374ac","categoryId":"a1b96dc4-24d5-4fdc-b7e8-79820ee338a4"}	product	normal	/images/products/robe-kente-premium.jpg	/images/icons/new-product.png	default	{"showImage":true,"requireInteraction":false}	/products/robe-kente-premium	[]	\N	\N	f	sent	2026-07-28 05:40:12.265+00	2026-07-28 05:40:12.265+00	\N	{"platform":"firebase","success":true,"recipients":1}	f	\N	0	{}	{"category":"Mode Africaine","userSegment":"fashion_lovers"}	new_products_2024	8e78eb5a-e929-42f4-a744-f502fde83c84	\N	\N	\N	\N	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	2026-07-28 05:40:12.265+00	2026-07-28 05:40:12.265+00
dafaf168-267e-4700-ab44-aaf1751f42a0	630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	\N	user_welcome	🎉 Bienvenue sur AfrikMode !	Merci de rejoindre AfrikMode ! Découvrez nos collections exclusives et profitez de 10% de réduction sur votre première commande.	{"isFirstTime":true,"welcomeDiscount":"10%"}	account	high	/images/welcome/banner.jpg	/images/icons/welcome.png	welcome	{"showImage":true,"vibrate":true,"requireInteraction":true}	/shop?welcome=true	[{"id":"start_shopping","text":"Commencer mes achats","url":"/shop"}]	\N	\N	f	delivered	2026-07-25 11:40:12.265+00	2026-07-25 11:40:12.265+00	2026-07-26 11:40:12.265+00	{"platform":"onesignal","success":true,"playerId":"test_player_id_123"}	t	\N	1	{"firstClickAt":"2026-07-26T11:40:12.265Z"}	{}	welcome_campaign_2024	\N	\N	\N	\N	\N	630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	\N	2026-07-25 11:40:12.265+00	2026-07-26 11:40:12.265+00
e7653aed-a9a4-45d8-83e7-19a50540e0b0	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	special_event	🎊 Vente Flash ce weekend !	Préparez-vous ! Vente flash exceptionnelle ce weekend avec jusqu'à 50% de réduction sur toute la collection.	{"eventId":"faa5c7c9-7660-4fb7-8cae-c04e49b20a67","eventType":"flash_sale","startDate":"2024-12-28T00:00:00Z","endDate":"2024-12-29T23:59:59Z"}	marketing	urgent	/images/events/flash-sale-weekend.jpg	/images/icons/flash-sale.png	urgent	{"showImage":true,"vibrate":true,"requireInteraction":true}	/events/flash-sale-weekend	[{"id":"view_deals","text":"Voir les offres","url":"/shop?event=flash-sale"},{"id":"remind_later","text":"Me rappeler","url":"/reminders/flash-sale"}]	2026-07-30 11:40:12.265+00	2026-08-01 11:40:12.265+00	t	scheduled	\N	\N	\N	{}	f	\N	0	{}	{"platform":"all","userRoles":["customer"],"lastActiveAfter":"2026-06-28T11:40:12.265Z"}	flash_sale_december_2024	a91d3278-a089-4fc0-9265-82e6cbb4c8ae	\N	\N	\N	\N	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N	2026-07-28 11:40:12.265+00	2026-07-28 11:40:12.265+00
586d7ec3-c796-48dc-a5f7-21cb1aae19af	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	welcome	Bienvenue sur AfrikMode ! 🎉	Bonjour Juste, découvrez nos magnifiques collections africaines	{"action":"welcome","userId":"09385b79-fc00-4648-b4d4-ae44bacc917a"}	account	normal	\N	\N	default	{}	/welcome	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-07-28 14:12:59.396983+00	2026-07-28 14:12:59.421+00
d734b6f8-5957-464d-a78c-7b541bab56e3	07eae51f-0bc3-433f-9042-321af621ab3a	\N	welcome	Bienvenue sur AfrikMode ! 🎉	Bonjour Amélie, découvrez nos magnifiques collections africaines	{"action":"welcome","userId":"07eae51f-0bc3-433f-9042-321af621ab3a"}	account	normal	\N	\N	default	{}	/welcome	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-07-28 14:30:27.299547+00	2026-07-28 14:30:27.344+00
2014bb01-1a51-49ec-b892-864d87d0990a	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260729-0474 a été confirmée pour un montant de 100 FCFA	{"action":"order","orderId":"aa478773-365c-43b6-801e-ce1b26796c45","orderNumber":"AFM-20260729-0474","totalAmount":100}	order	high	\N	\N	default	{}	/orders/aa478773-365c-43b6-801e-ce1b26796c45	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	aa478773-365c-43b6-801e-ce1b26796c45	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-07-29 17:36:13.632884+00	2026-07-29 17:36:13.679+00
a6274868-46ce-41b0-8a3a-25cd0d390a54	07eae51f-0bc3-433f-9042-321af621ab3a	\N	vendor_payment	Paiement commande credite	Commande #AFM-20260729-0474: +90 FCFA (commission 10 FCFA)	{"action":"vendor_payment","orderNumber":"AFM-20260729-0474","amount":90,"commission":10,"transactionId":"1401575d-8c60-447a-8f10-f0a2460ae26f"}	payment	high	\N	\N	default	{}	/vendor/finances	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	aa478773-365c-43b6-801e-ce1b26796c45	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-07-30 00:38:46.705328+00	2026-07-30 00:38:46.747+00
e8311310-2201-4f33-bd84-4bc6032c781b	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	delivery	Livraison confirmée ! ✅	Vous avez confirmé la réception de votre commande #AFM-20260729-0474	{"action":"delivery_confirmed","orderNumber":"AFM-20260729-0474","confirmedAt":"2026-07-30T00:38:46.765Z"}	order	high	\N	\N	default	{}	/orders/AFM-20260729-0474	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-07-30 00:38:46.782139+00	2026-07-30 00:38:46.795+00
513e3ac4-2c5e-48a4-a5e3-5b31844ae3ac	07eae51f-0bc3-433f-9042-321af621ab3a	\N	system	Retrait approuvé	Votre demande de retrait a été approuvée : 81 FCFA vous ont été versés.	{"action":"system"}	system	high	\N	\N	default	{}	\N	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-07-30 02:12:18.960088+00	2026-07-30 02:12:18.985+00
948f4e2e-1bfe-423a-904f-aa518c1fa203	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260731-9547 a été confirmée pour un montant de 100 FCFA	{"action":"order","orderId":"ecc0bb63-d8a5-4523-9532-928db9d395d8","orderNumber":"AFM-20260731-9547","totalAmount":100}	order	high	\N	\N	default	{}	/orders/ecc0bb63-d8a5-4523-9532-928db9d395d8	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	ecc0bb63-d8a5-4523-9532-928db9d395d8	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-07-31 10:32:10.747749+00	2026-07-31 10:32:10.764+00
ffdef6a5-863a-4f3d-bfaa-b68f6eecc638	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260731-8064 a été confirmée pour un montant de 100 FCFA	{"action":"order","orderId":"b4a04f4c-0d10-48d0-bdc2-0cd4257e588e","orderNumber":"AFM-20260731-8064","totalAmount":100}	order	high	\N	\N	default	{}	/orders/b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-07-31 10:38:38.998822+00	2026-07-31 10:38:39.013+00
ad4fc206-2776-4a02-85e7-7e1c1a005653	07eae51f-0bc3-433f-9042-321af621ab3a	\N	vendor_payment	Paiement commande credite	Commande #AFM-20260731-8064: +90 FCFA (commission 10 FCFA)	{"action":"vendor_payment","orderNumber":"AFM-20260731-8064","amount":90,"commission":10,"transactionId":"f0c43483-0fa5-46f5-9f25-ef8d98bf90fc"}	payment	high	\N	\N	default	{}	/vendor/finances	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-07-31 10:53:27.451502+00	2026-07-31 10:53:27.469+00
0e7e4287-c1f0-4323-b7e9-72909be22ca2	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	delivery	Livraison confirmée ! ✅	Vous avez confirmé la réception de votre commande #AFM-20260731-8064	{"action":"delivery_confirmed","orderNumber":"AFM-20260731-8064","confirmedAt":"2026-07-31T10:53:27.490Z"}	order	high	\N	\N	default	{}	/orders/AFM-20260731-8064	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-07-31 10:53:27.500904+00	2026-07-31 10:53:27.53+00
32002752-6572-437b-94b6-de745b47000f	07eae51f-0bc3-433f-9042-321af621ab3a	\N	vendor_funds_available	Fonds disponibles au retrait	Commande #AFM-20260729-0474: 90.00 FCFA est maintenant disponible	{"action":"vendor_funds_available","orderNumber":"AFM-20260729-0474","amount":"90.00","availableBalance":"0.00"}	payment	normal	\N	\N	default	{}	/vendor/finances/payouts	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-08-06 02:00:00.271758+00	2026-08-06 02:00:00.294+00
4b24e304-67f8-4030-919e-2b40c8d82465	07eae51f-0bc3-433f-9042-321af621ab3a	\N	system	Retrait approuvé	Votre demande de retrait a été approuvée : 81 FCFA vous ont été versés.	{"action":"system"}	system	high	\N	\N	default	{}	\N	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-08-07 01:05:35.835927+00	2026-08-07 01:05:35.852+00
fda6b175-9bec-4ce1-8f60-58d873b67456	07eae51f-0bc3-433f-9042-321af621ab3a	\N	system	Retrait approuvé	Votre demande de retrait a été approuvée : 81 FCFA vous ont été versés.	{"action":"system"}	system	high	\N	\N	default	{}	\N	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-08-07 01:05:35.927024+00	2026-08-07 01:05:35.93+00
a8f78ddf-5d61-48ed-ae15-8d8f37ba8e6d	07eae51f-0bc3-433f-9042-321af621ab3a	\N	system	Retrait approuvé	Votre demande de retrait a été approuvée : 1400 FCFA vous ont été versés.	{"action":"system"}	system	high	\N	\N	default	{}	\N	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-08-07 01:08:09.429304+00	2026-08-07 01:08:09.434+00
5477d5a5-4d36-4340-87fc-0a65a896df33	07eae51f-0bc3-433f-9042-321af621ab3a	\N	system	Retrait approuvé	Votre demande de retrait a été approuvée : 360 FCFA vous ont été versés.	{"action":"system"}	system	high	\N	\N	default	{}	\N	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-08-07 03:18:29.292935+00	2026-08-07 03:18:29.305+00
10a40bc6-c64f-4a2d-beac-b679c902954a	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260810-4822 a été confirmée pour un montant de 100 FCFA	{"action":"order","orderId":"08bdac10-117c-49b7-9389-c7c746948522","orderNumber":"AFM-20260810-4822","totalAmount":100}	order	high	\N	\N	default	{}	/orders/08bdac10-117c-49b7-9389-c7c746948522	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	08bdac10-117c-49b7-9389-c7c746948522	\N	\N	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	2026-08-10 05:11:39.512736+00	2026-08-10 05:11:39.55+00
3de6931f-56db-4ffc-8db8-d4c8128bde22	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260810-6692 a été confirmée pour un montant de 100 FCFA	{"action":"order","orderId":"9b538617-b9d2-458c-a7cd-36e26e26e21a","orderNumber":"AFM-20260810-6692","totalAmount":100}	order	high	\N	\N	default	{}	/orders/9b538617-b9d2-458c-a7cd-36e26e26e21a	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	9b538617-b9d2-458c-a7cd-36e26e26e21a	\N	\N	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	2026-08-10 05:17:35.98466+00	2026-08-10 05:17:36.058+00
6793ca8a-e909-4a57-81b9-ed110f3359cb	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260810-7607 a été confirmée pour un montant de 100 FCFA	{"action":"order","orderId":"aae8507f-f738-4f6b-a2bd-9ecde228bae8","orderNumber":"AFM-20260810-7607","totalAmount":100}	order	high	\N	\N	default	{}	/orders/aae8507f-f738-4f6b-a2bd-9ecde228bae8	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	aae8507f-f738-4f6b-a2bd-9ecde228bae8	\N	\N	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	2026-08-10 05:19:30.652216+00	2026-08-10 05:19:30.664+00
b815d6a5-0560-4b96-8300-2a8ba7d3e036	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260810-9839 a été confirmée pour un montant de 100 FCFA	{"action":"order","orderId":"0419a282-df7f-4eb0-9d93-5f4289d7fa59","orderNumber":"AFM-20260810-9839","totalAmount":100}	order	high	\N	\N	default	{}	/orders/0419a282-df7f-4eb0-9d93-5f4289d7fa59	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	0419a282-df7f-4eb0-9d93-5f4289d7fa59	\N	\N	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	2026-08-10 05:21:06.93621+00	2026-08-10 05:21:06.966+00
38d5ce5d-e901-4f44-899f-1378a037bb6d	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260811-5530 a été confirmée pour un montant de 45000 FCFA	{"action":"order","orderId":"b26ab73a-6159-450d-b52c-4daab4eb72ca","orderNumber":"AFM-20260811-5530","totalAmount":45000}	order	high	\N	\N	default	{}	/orders/b26ab73a-6159-450d-b52c-4daab4eb72ca	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	b26ab73a-6159-450d-b52c-4daab4eb72ca	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-08-11 22:41:18.169775+00	2026-08-11 22:41:18.194+00
d8e831fb-673f-4171-b1ed-70a5c002b513	07eae51f-0bc3-433f-9042-321af621ab3a	\N	vendor_funds_available	Fonds disponibles au retrait	Commande #AFM-20260731-8064: 90.00 FCFA est maintenant disponible	{"action":"vendor_funds_available","orderNumber":"AFM-20260731-8064","amount":"90.00","availableBalance":"-1990.00"}	payment	normal	\N	\N	default	{}	/vendor/finances/payouts	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	2026-08-16 02:00:00.144744+00	2026-08-16 02:00:00.16+00
444726bd-817a-420b-9a95-29ad4d760036	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	welcome	Bienvenue sur AfrikMode ! 🎉	Bonjour Samuel, découvrez nos magnifiques collections africaines	{"action":"welcome","userId":"aad7da1e-3331-45fd-a3ec-28566e36537f"}	account	normal	\N	\N	default	{}	/welcome	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	2026-08-18 13:11:59.039563+00	2026-08-18 13:11:59.11+00
037d8e4e-c59d-4e3c-9955-3572fae64ae3	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260818-5809 a été confirmée pour un montant de 45000 FCFA	{"action":"order","orderId":"dc115e33-0ae2-4e46-97b1-4687f52ac870","orderNumber":"AFM-20260818-5809","totalAmount":45000}	order	high	\N	\N	default	{}	/orders/dc115e33-0ae2-4e46-97b1-4687f52ac870	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	dc115e33-0ae2-4e46-97b1-4687f52ac870	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-08-18 13:56:56.613732+00	2026-08-18 13:56:56.718+00
e5df27e6-ab4c-4051-bdbe-5964dc5e8959	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260818-6461 a été confirmée pour un montant de 35000 FCFA	{"action":"order","orderId":"13caf368-c501-4a45-a6ca-9b05b1a81b10","orderNumber":"AFM-20260818-6461","totalAmount":35000}	order	high	\N	\N	default	{}	/orders/13caf368-c501-4a45-a6ca-9b05b1a81b10	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	13caf368-c501-4a45-a6ca-9b05b1a81b10	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-08-18 13:59:56.22159+00	2026-08-18 13:59:56.257+00
f5d1e915-c81e-4730-8dbf-3028f3310813	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	vendor_payment	Paiement commande credite	Commande #AFM-20260818-6461: +31500 FCFA (commission 3500 FCFA)	{"action":"vendor_payment","orderNumber":"AFM-20260818-6461","amount":31500,"commission":3500,"transactionId":"4c8bb891-a231-499d-a018-7b24a7879725"}	payment	high	\N	\N	default	{}	/vendor/finances	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	13caf368-c501-4a45-a6ca-9b05b1a81b10	\N	\N	\N	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	2026-08-18 14:18:47.525745+00	2026-08-18 14:18:47.622+00
74a113c7-f7e1-459c-a5bd-6031cce42a68	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	delivery	Livraison confirmée ! ✅	Vous avez confirmé la réception de votre commande #AFM-20260818-6461	{"action":"delivery_confirmed","orderNumber":"AFM-20260818-6461","confirmedAt":"2026-08-18T14:18:47.656Z"}	order	high	\N	\N	default	{}	/orders/AFM-20260818-6461	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-08-18 14:18:47.658594+00	2026-08-18 14:18:47.692+00
90f60a3b-1ae5-4904-8ec1-b9d7524e04de	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	system	Retrait approuvé	Votre demande de retrait a été approuvée : 19600 FCFA vous ont été versés.	{"action":"system"}	system	high	\N	\N	default	{}	\N	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	2026-08-18 14:32:34.840053+00	2026-08-18 14:32:34.865+00
b58e15c7-5a49-495b-a372-3756fd3d4e00	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260820-6349 a été confirmée pour un montant de 35000 FCFA	{"action":"order","orderId":"6fe051ae-fe85-4187-abdc-7e847c65f4d8","orderNumber":"AFM-20260820-6349","totalAmount":35000}	order	high	\N	\N	default	{}	/orders/6fe051ae-fe85-4187-abdc-7e847c65f4d8	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	6fe051ae-fe85-4187-abdc-7e847c65f4d8	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-08-20 04:28:46.180658+00	2026-08-20 04:28:46.41+00
4b3e7fdd-35bd-46bf-83de-75e73df71f5e	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	vendor_payment	Paiement commande credite	Commande #AFM-20260820-6349: +31500 FCFA (commission 3500 FCFA)	{"action":"vendor_payment","orderNumber":"AFM-20260820-6349","amount":31500,"commission":3500,"transactionId":"936f869b-b2be-4dbb-9f1a-866d7dad53db"}	payment	high	\N	\N	default	{}	/vendor/finances	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	6fe051ae-fe85-4187-abdc-7e847c65f4d8	\N	\N	\N	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	2026-08-20 04:31:26.880477+00	2026-08-20 04:31:26.919+00
73a9061c-5d60-4996-957c-d039ed8277c0	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	delivery	Livraison confirmée ! ✅	Vous avez confirmé la réception de votre commande #AFM-20260820-6349	{"action":"delivery_confirmed","orderNumber":"AFM-20260820-6349","confirmedAt":"2026-08-20T04:31:26.958Z"}	order	high	\N	\N	default	{}	/orders/AFM-20260820-6349	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	2026-08-20 04:31:26.963292+00	2026-08-20 04:31:26.999+00
ba6055fc-2a2c-477f-bb1b-8550a84ba0ba	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	system	Retrait approuvé	Votre demande de retrait a été approuvée : 5149.9 FCFA vous ont été versés.	{"action":"system"}	system	high	\N	\N	default	{}	\N	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	2026-08-20 04:33:14.76297+00	2026-08-20 04:33:14.775+00
7a136998-9360-41f9-be5b-6df1a072cae5	d0347700-fecb-4416-8100-0f345271a171	\N	welcome	Bienvenue sur AfrikMode ! 🎉	Bonjour ameie, découvrez nos magnifiques collections africaines	{"action":"welcome","userId":"d0347700-fecb-4416-8100-0f345271a171"}	account	normal	\N	\N	default	{}	/welcome	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	\N	\N	\N	\N	d0347700-fecb-4416-8100-0f345271a171	\N	2026-08-20 08:26:12.469956+00	2026-08-20 08:26:12.548+00
9ce46da7-f333-4be3-9f8f-65efaea6df6f	d0347700-fecb-4416-8100-0f345271a171	\N	order	Commande confirmée ! 📦	Votre commande #AFM-20260820-2954 a été confirmée pour un montant de 2550000 FCFA	{"action":"order","orderId":"ae440906-e044-480e-9578-3e28d0cf573b","orderNumber":"AFM-20260820-2954","totalAmount":2550000}	order	high	\N	\N	default	{}	/orders/ae440906-e044-480e-9578-3e28d0cf573b	[]	\N	\N	f	failed	\N	\N	\N	"Aucun token de device trouvé"	f	\N	0	{}	{}	\N	\N	ae440906-e044-480e-9578-3e28d0cf573b	\N	\N	\N	d0347700-fecb-4416-8100-0f345271a171	\N	2026-08-20 08:29:07.766327+00	2026-08-20 08:29:07.832+00
\.


--
-- Data for Name: offline_cache_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.offline_cache_logs (id, user_id, data_type, cache_key, data_size, preferences, cached_at, expires_at, last_accessed_at, access_count, is_valid) FROM stdin;
\.


--
-- Data for Name: offline_sync_queue; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.offline_sync_queue (id, user_id, change_id, change_type, change_data, status, error_message, retry_count, created_at, synced_at) FROM stdin;
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, store_id, product_name, product_sku, product_description, product_image, variant_name, variant_attributes, quantity, unit_price, total_price, currency, discount_amount, discount_reason, fabric_type, fabric_origin, artisan_name, artisan_location, cultural_significance, is_customized, customization_details, customization_notes, customization_fee, status, tracking_number, shipped_at, delivered_at, reviewed, rating, review_text, reviewed_at, tenant_id, created_at, updated_at) FROM stdin;
b0af3bd5-eb9f-4662-8214-75a073e693a3	aa478773-365c-43b6-801e-ce1b26796c45	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	1	100.00	100.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-07-29 17:36:11.011117+00	2026-07-29 17:36:11.011117+00
d5c28425-e293-4bc7-9130-ffc900f16436	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	1	100.00	100.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-07-31 10:38:35.333145+00	2026-07-31 10:38:35.333145+00
273e3f2f-3c5f-465d-aa66-6c0b507c2a36	ecc0bb63-d8a5-4523-9532-928db9d395d8	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	1	100.00	100.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	cancelled	\N	\N	\N	f	\N	\N	\N	\N	2026-07-31 10:32:07.332721+00	2026-07-31 10:32:07.332721+00
e43d459c-9302-435c-a126-f07932b14cbf	ba5af65e-72d6-4991-a3a6-351f3e79e983	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	30	100.00	3000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	delivered	\N	\N	2026-08-05 01:06:18.092+00	f	\N	\N	\N	\N	2026-08-03 01:06:18.092+00	2026-08-07 01:06:18.092+00
b6652a41-0eac-40fa-b904-d4c83ff7dd09	08bdac10-117c-49b7-9389-c7c746948522	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	1	100.00	100.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-10 05:11:39.433358+00	2026-08-10 05:11:39.433358+00
037afe6e-d37a-4644-a9bd-e0f816205931	9b538617-b9d2-458c-a7cd-36e26e26e21a	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	1	100.00	100.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-10 05:17:35.94683+00	2026-08-10 05:17:35.94683+00
4bfc65b7-e813-44d9-af76-eb7b83458f79	aae8507f-f738-4f6b-a2bd-9ecde228bae8	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	1	100.00	100.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-10 05:19:30.62201+00	2026-08-10 05:19:30.62201+00
6b3890cb-2729-4e90-acd8-58725fda1db8	0419a282-df7f-4eb0-9d93-5f4289d7fa59	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	5158f446-3597-45c1-9c8d-a5d6a79c7be3	Vetement femme classe	\N	\N	\N	\N	\N	1	100.00	100.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-10 05:21:06.895246+00	2026-08-10 05:21:06.895246+00
356662be-6a66-499e-94f5-8415fbc040b2	b26ab73a-6159-450d-b52c-4daab4eb72ca	c51e9a23-5658-45bb-8c5d-5beb080d7571	00000000-4444-4444-4444-444444444444	Duo Enfants « Gala »	\N	\N	\N	\N	\N	1	45000.00	45000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-11 22:41:15.231661+00	2026-08-11 22:41:15.231661+00
6c592a78-5171-48e6-9c0c-a9ce6e19f24d	dc115e33-0ae2-4e46-97b1-4687f52ac870	c51e9a23-5658-45bb-8c5d-5beb080d7571	00000000-4444-4444-4444-444444444444	Duo Enfants « Gala »	\N	\N	\N	\N	\N	1	45000.00	45000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-18 13:56:53.524324+00	2026-08-18 13:56:53.524324+00
381bf3d3-d6b1-47f9-9b1e-de6ca8b89161	13caf368-c501-4a45-a6ca-9b05b1a81b10	f4d2a23e-33de-4197-afcc-8883b2f93865	0c922948-915e-485c-9ef1-63764dcc2cfd	Robe Ankara Asymétrique "Adaeze"	\N	\N	\N	\N	\N	1	35000.00	35000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-18 13:59:53.849174+00	2026-08-18 13:59:53.849174+00
895c45ff-0738-417b-b9e1-06937f2d3e47	6fe051ae-fe85-4187-abdc-7e847c65f4d8	f4d2a23e-33de-4197-afcc-8883b2f93865	0c922948-915e-485c-9ef1-63764dcc2cfd	Robe Ankara Asymétrique "Adaeze"	\N	\N	\N	\N	\N	1	35000.00	35000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-20 04:28:43.484307+00	2026-08-20 04:28:43.484307+00
9251ca5b-3add-4098-b9da-b21653f6a111	91f0ed9c-4b8f-40b3-8443-a1414b8a2506	a40d18c7-56e2-491b-ac1f-e3614a4a61a3	e7137b19-4a66-47b5-9c4a-365e4b2a450a	1. Robe en Wax — Vêtements Femmes	\N	\N	\N	\N	\N	3	850000.00	2550000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-20 08:27:52.15401+00	2026-08-20 08:27:52.15401+00
17630d7a-c93d-4f55-a230-090a3d48afd9	d2ce6893-0402-4e93-be1c-491fc40e7f9b	a40d18c7-56e2-491b-ac1f-e3614a4a61a3	e7137b19-4a66-47b5-9c4a-365e4b2a450a	1. Robe en Wax — Vêtements Femmes	\N	\N	\N	\N	\N	3	850000.00	2550000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-20 08:28:00.917969+00	2026-08-20 08:28:00.917969+00
35b829b1-9009-4261-9931-eb5b6f440c0e	ae440906-e044-480e-9578-3e28d0cf573b	a40d18c7-56e2-491b-ac1f-e3614a4a61a3	e7137b19-4a66-47b5-9c4a-365e4b2a450a	1. Robe en Wax — Vêtements Femmes	\N	\N	\N	\N	\N	3	850000.00	2550000.00	FCFA	0.00	\N	\N	\N	\N	\N	\N	f	\N	\N	0.00	pending	\N	\N	\N	f	\N	\N	\N	\N	2026-08-20 08:29:00.851778+00	2026-08-20 08:29:00.851778+00
\.


--
-- Data for Name: order_reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_reviews (id, order_id, customer_id, store_id, rating, comment, quality_rating, delivery_rating, service_rating, created_at, updated_at, rejection_reason, is_verified_purchase, metadata, deleted_at, status) FROM stdin;
\.


--
-- Data for Name: order_status_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_status_history (id, order_id, changed_by, old_status, new_status, notes, location, latitude, longitude, metadata, created_at) FROM stdin;
c4a87ef3-fe44-4476-a79b-72f504f3032e	aa478773-365c-43b6-801e-ce1b26796c45	07eae51f-0bc3-433f-9042-321af621ab3a	paid	processing	\N	\N	\N	\N	\N	2026-07-29 18:40:05.731463+00
d9d1dec1-7853-4715-b27a-b15cfbb6d683	aa478773-365c-43b6-801e-ce1b26796c45	07eae51f-0bc3-433f-9042-321af621ab3a	processing	shipped	Shipped with kodjo - Tracking: TG-20260729-5274	\N	\N	\N	\N	2026-07-29 23:22:25.94799+00
b5b637a2-0005-4b58-8ba8-83afb425e819	aa478773-365c-43b6-801e-ce1b26796c45	07eae51f-0bc3-433f-9042-321af621ab3a	shipped	shipped	Shipped with kodjo - Tracking: TG-20260729-2595	\N	\N	\N	\N	2026-07-29 23:25:35.361629+00
93fd5886-83df-4c10-b6ef-db1394a36a5a	aa478773-365c-43b6-801e-ce1b26796c45	07eae51f-0bc3-433f-9042-321af621ab3a	shipped	in_transit	Colis pris en charge par le livreur	\N	\N	\N	\N	2026-07-30 00:29:42.501997+00
b31efc8c-79a3-473e-abe9-e4cc6ab35b4e	aa478773-365c-43b6-801e-ce1b26796c45	07eae51f-0bc3-433f-9042-321af621ab3a	in_transit	out_for_delivery	\N	\N	\N	\N	\N	2026-07-30 00:36:49.895837+00
8ee9fe7c-35c2-43ab-8ffb-e1f67e5e53a1	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	07eae51f-0bc3-433f-9042-321af621ab3a	paid	processing	\N	\N	\N	\N	\N	2026-07-31 10:40:14.009676+00
2a666d7c-6ed2-42d5-bfb7-a7fd1f4e319b	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	07eae51f-0bc3-433f-9042-321af621ab3a	processing	shipped	Shipped with Adjo - Tracking: TG-20260731-7253	\N	\N	\N	\N	2026-07-31 10:50:27.579909+00
d105941b-d538-4d90-94db-16f7634d1606	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	07eae51f-0bc3-433f-9042-321af621ab3a	shipped	in_transit	\N	\N	\N	\N	\N	2026-07-31 10:52:48.999643+00
5bcfdc31-2a77-4c2c-8718-400056c80cb8	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	07eae51f-0bc3-433f-9042-321af621ab3a	in_transit	out_for_delivery	\N	\N	\N	\N	\N	2026-07-31 10:53:07.396405+00
92f8d421-5605-423e-a37b-e949d0933921	13caf368-c501-4a45-a6ca-9b05b1a81b10	aad7da1e-3331-45fd-a3ec-28566e36537f	paid	processing	\N	\N	\N	\N	\N	2026-08-18 14:00:46.333119+00
07fbd9cf-4ac7-4419-93a3-eb6ca87a5486	13caf368-c501-4a45-a6ca-9b05b1a81b10	aad7da1e-3331-45fd-a3ec-28566e36537f	processing	shipped	Shipped with AMIVI - Tracking: TG-20260818-7137	\N	\N	\N	\N	2026-08-18 14:16:09.959017+00
6941fff6-432d-4748-900e-0d609469dbeb	13caf368-c501-4a45-a6ca-9b05b1a81b10	aad7da1e-3331-45fd-a3ec-28566e36537f	shipped	in_transit	\N	\N	\N	\N	\N	2026-08-18 14:17:07.836942+00
244ee0a0-cfad-4673-8834-6863def8630e	13caf368-c501-4a45-a6ca-9b05b1a81b10	aad7da1e-3331-45fd-a3ec-28566e36537f	in_transit	out_for_delivery	\N	\N	\N	\N	\N	2026-08-18 14:17:09.543663+00
cfaeee3f-04af-4981-b777-86a7eeab5190	6fe051ae-fe85-4187-abdc-7e847c65f4d8	aad7da1e-3331-45fd-a3ec-28566e36537f	paid	processing	\N	\N	\N	\N	\N	2026-08-20 04:29:33.289887+00
d98ceb1c-c8a5-4460-a816-8ad96854e158	6fe051ae-fe85-4187-abdc-7e847c65f4d8	aad7da1e-3331-45fd-a3ec-28566e36537f	processing	shipped	Shipped with AMIVI - Tracking: TG-20260820-3662	\N	\N	\N	\N	2026-08-20 04:29:54.381421+00
06fb30b8-441f-40d0-966f-f20fc204d3b0	6fe051ae-fe85-4187-abdc-7e847c65f4d8	aad7da1e-3331-45fd-a3ec-28566e36537f	shipped	in_transit	\N	\N	\N	\N	\N	2026-08-20 04:30:26.593112+00
6f85d5dd-4ad9-4257-b5c8-4ec191d9fe79	6fe051ae-fe85-4187-abdc-7e847c65f4d8	aad7da1e-3331-45fd-a3ec-28566e36537f	in_transit	out_for_delivery	\N	\N	\N	\N	\N	2026-08-20 04:30:28.284461+00
4f469574-75d7-4d11-8b62-8289356c9592	ae440906-e044-480e-9578-3e28d0cf573b	09385b79-fc00-4648-b4d4-ae44bacc917a	paid	processing	\N	\N	\N	\N	\N	2026-08-20 08:30:00.11652+00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, order_number, customer_id, store_id, status, subtotal, shipping_cost, tax_amount, discount_amount, total_amount, currency, coupon_code, coupon_discount, delivery_address, billing_address, delivery_method, delivery_notes, estimated_delivery_date, actual_delivery_date, customer_phone, customer_email, customer_name, tracking_number, tracking_url, carrier, payment_method, payment_status, payment_date, payment_reference, payment_notes, customer_notes, admin_notes, language, source, tenant_id, created_at, updated_at, deleted_at, created_by, updated_by, deleted_by, payment_collected_at, payment_collected_by, cash_collection_notes, cod_collected_at, cod_collected_by, cod_amount_collected, cod_collection_notes, delivered_at, confirmed_at, confirmed_by, delivery_confirmation_notes, auto_confirmed, payout_processed, payout_processed_at, vendor_payout_amount, platform_commission, custom_carrier_name, custom_carrier_phone, custom_carrier_email) FROM stdin;
aa478773-365c-43b6-801e-ce1b26796c45	AFM-20260729-0474	09385b79-fc00-4648-b4d4-ae44bacc917a	5158f446-3597-45c1-9c8d-a5d6a79c7be3	delivered	100.00	0.00	0.00	0.00	100.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	pickup		\N	\N	+22892236069	moijuste755@gmail.com	Juste MOI	TG-20260729-2595	\N	kodjo	mobile_money	paid	2026-07-29 17:44:21.170143+00	\N	\N	\N	\N	fr	web	\N	2026-07-29 17:36:11.011117+00	2026-07-30 00:38:46.556397+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-30 00:38:46.556397+00	09385b79-fc00-4648-b4d4-ae44bacc917a	tres beau colis	f	t	2026-07-30 00:38:46.556397+00	90.00	10.00	kodjo	+22892236069	\N
b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	AFM-20260731-8064	09385b79-fc00-4648-b4d4-ae44bacc917a	5158f446-3597-45c1-9c8d-a5d6a79c7be3	delivered	100.00	0.00	0.00	0.00	100.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	pickup		\N	\N	+22892236069	moijuste755@gmail.com	Juste MOI	TG-20260731-7253	\N	Adjo	mobile_money	paid	2026-07-31 10:39:08.428999+00	\N	\N	\N	\N	fr	web	\N	2026-07-31 10:38:35.333145+00	2026-07-31 10:53:27.353472+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-31 10:53:27.353472+00	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	f	t	2026-07-31 10:53:27.353472+00	90.00	10.00	Adjo	+22892236069	\N
ecc0bb63-d8a5-4523-9532-928db9d395d8	AFM-20260731-9547	09385b79-fc00-4648-b4d4-ae44bacc917a	5158f446-3597-45c1-9c8d-a5d6a79c7be3	cancelled	100.00	0.00	0.00	0.00	100.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	pickup		\N	\N	+22892236069	moijuste755@gmail.com	Juste MOI	\N	\N	\N	mobile_money	failed	\N	\N	\N	\N	oui	fr	web	\N	2026-07-31 10:32:07.332721+00	2026-08-05 17:20:45.875469+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
ba5af65e-72d6-4991-a3a6-351f3e79e983	AFM-20260803-2907	09385b79-fc00-4648-b4d4-ae44bacc917a	5158f446-3597-45c1-9c8d-a5d6a79c7be3	delivered	3000.00	0.00	0.00	0.00	3000.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	pickup		\N	2026-08-05 01:06:18.092+00	+22892236069	moijuste755@gmail.com	Juste MOI	\N	\N	Adjo	mobile_money	paid	2026-08-03 01:06:18.092+00	\N	\N	\N	\N	fr	web	\N	2026-08-03 01:06:18.092+00	2026-08-07 01:06:18.092+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-05 01:06:18.092+00	2026-08-06 01:06:18.092+00	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	f	f	\N	\N	\N	Adjo	+22892236069	\N
08bdac10-117c-49b7-9389-c7c746948522	AFM-20260810-4822	9ad55a48-4118-47a7-b08f-e92f8a9f1043	5158f446-3597-45c1-9c8d-a5d6a79c7be3	pending	100.00	0.00	0.00	0.00	100.00	FCFA	\N	0.00	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000","coordinates":null}	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000"}	standard	\N	\N	\N	+22890000000	customer@test.com	Client Test	\N	\N	\N	cash_on_delivery	pending	\N	\N	\N	\N	\N	fr	web	\N	2026-08-10 05:11:39.433358+00	2026-08-10 05:11:39.433358+00	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
9b538617-b9d2-458c-a7cd-36e26e26e21a	AFM-20260810-6692	9ad55a48-4118-47a7-b08f-e92f8a9f1043	5158f446-3597-45c1-9c8d-a5d6a79c7be3	pending	100.00	0.00	0.00	0.00	100.00	FCFA	\N	0.00	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000","coordinates":null}	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000"}	standard	\N	\N	\N	+22890000000	customer@test.com	Client Test	\N	\N	\N	cash_on_delivery	pending	\N	\N	\N	\N	\N	fr	web	\N	2026-08-10 05:17:35.94683+00	2026-08-10 05:17:35.94683+00	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
aae8507f-f738-4f6b-a2bd-9ecde228bae8	AFM-20260810-7607	9ad55a48-4118-47a7-b08f-e92f8a9f1043	5158f446-3597-45c1-9c8d-a5d6a79c7be3	pending	100.00	0.00	0.00	0.00	100.00	FCFA	\N	0.00	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000","coordinates":null}	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000"}	standard	\N	\N	\N	+22890000000	customer@test.com	Client Test	\N	\N	\N	cash_on_delivery	pending	\N	\N	\N	\N	\N	fr	web	\N	2026-08-10 05:19:30.62201+00	2026-08-10 05:19:30.62201+00	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
0419a282-df7f-4eb0-9d93-5f4289d7fa59	AFM-20260810-9839	9ad55a48-4118-47a7-b08f-e92f8a9f1043	5158f446-3597-45c1-9c8d-a5d6a79c7be3	pending	100.00	0.00	0.00	0.00	100.00	FCFA	\N	0.00	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000","coordinates":null}	{"first_name":"Client","last_name":"Test","address":"123 Rue du Test","city":"Lomé","country":"Togo","phone":"+22890000000"}	standard	\N	\N	\N	+22890000000	customer@test.com	Client Test	\N	\N	\N	cash_on_delivery	pending	\N	\N	\N	\N	\N	fr	web	\N	2026-08-10 05:21:06.895246+00	2026-08-10 05:21:06.895246+00	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
b26ab73a-6159-450d-b52c-4daab4eb72ca	AFM-20260811-5530	09385b79-fc00-4648-b4d4-ae44bacc917a	00000000-4444-4444-4444-444444444444	pending	45000.00	0.00	0.00	0.00	45000.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	standard		\N	\N	+22892236069	moijuste755@gmail.com	Juste MOI	\N	\N	\N	card	pending	\N	\N	\N	\N	\N	fr	web	\N	2026-08-11 22:41:15.231661+00	2026-08-11 22:41:15.231661+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
dc115e33-0ae2-4e46-97b1-4687f52ac870	AFM-20260818-5809	09385b79-fc00-4648-b4d4-ae44bacc917a	00000000-4444-4444-4444-444444444444	paid	45000.00	0.00	0.00	0.00	45000.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	standard		\N	\N	+22892236069	moijuste755@gmail.com	Juste MOI	\N	\N	\N	mobile_money	paid	2026-08-18 13:57:26.141518+00	\N	\N	\N	\N	fr	web	\N	2026-08-18 13:56:53.524324+00	2026-08-18 13:57:26.141518+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
13caf368-c501-4a45-a6ca-9b05b1a81b10	AFM-20260818-6461	09385b79-fc00-4648-b4d4-ae44bacc917a	0c922948-915e-485c-9ef1-63764dcc2cfd	delivered	35000.00	0.00	0.00	0.00	35000.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	standard		2026-08-28 00:00:00+00	\N	+22892236069	moijuste755@gmail.com	Juste MOI	TG-20260818-7137	\N	AMIVI	mobile_money	paid	2026-08-18 14:00:08.37022+00	\N	\N	\N	\N	fr	web	\N	2026-08-18 13:59:53.849174+00	2026-08-18 14:18:47.440979+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-18 14:18:47.440979+00	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	f	t	2026-08-18 14:18:47.440979+00	31500.00	3500.00	AMIVI	+22892236069	ameliekavege8@gmail.com
6fe051ae-fe85-4187-abdc-7e847c65f4d8	AFM-20260820-6349	09385b79-fc00-4648-b4d4-ae44bacc917a	0c922948-915e-485c-9ef1-63764dcc2cfd	delivered	35000.00	0.00	0.00	0.00	35000.00	FCFA	\N	0.00	{"first_name":"Juste","last_name":"MOI","address_line_1":"lapampa","city":"lome","postal_code":"","country":"TG","phone":"+22892236069","address":"lapampa","coordinates":null}	{"address_id":"c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7"}	standard		2026-08-29 00:00:00+00	\N	+22892236069	moijuste755@gmail.com	Juste MOI	TG-20260820-3662	\N	AMIVI	mobile_money	paid	2026-08-20 04:29:00.10326+00	\N	\N	\N	\N	fr	web	\N	2026-08-20 04:28:43.484307+00	2026-08-20 04:31:26.788113+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-20 04:31:26.788113+00	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	f	t	2026-08-20 04:31:26.788113+00	31500.00	3500.00	AMIVI	+22892236069	ameliekavege8@gmail.com
91f0ed9c-4b8f-40b3-8443-a1414b8a2506	AFM-20260820-1394	d0347700-fecb-4416-8100-0f345271a171	e7137b19-4a66-47b5-9c4a-365e4b2a450a	cancelled	2550000.00	0.00	0.00	0.00	2550000.00	FCFA	\N	0.00	{"first_name":"ameie","last_name":"Anonymous","address_line_1":"lome","city":"lome","postal_code":"","country":"Togo","phone":"9862356","address":"lome","coordinates":null}	{"first_name":"ameie","last_name":"Anonymous","address_line_1":"lome","city":"lome","postal_code":"","country":"Togo","phone":"9862356","address":"lome"}	standard		\N	\N	9862356	anonymouscompte4@gmail.com	ameie Anonymous	\N	\N	\N	mobile_money	failed	\N	\N	\N	\N	Erreur paiement: Format de numéro de téléphone invalide	fr	web	\N	2026-08-20 08:27:52.15401+00	2026-08-20 08:27:52.22192+00	\N	d0347700-fecb-4416-8100-0f345271a171	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
d2ce6893-0402-4e93-be1c-491fc40e7f9b	AFM-20260820-2064	d0347700-fecb-4416-8100-0f345271a171	e7137b19-4a66-47b5-9c4a-365e4b2a450a	cancelled	2550000.00	0.00	0.00	0.00	2550000.00	FCFA	\N	0.00	{"first_name":"ameie","last_name":"Anonymous","address_line_1":"lome","city":"lome","postal_code":"","country":"Togo","phone":"9862356","address":"lome","coordinates":null}	{"first_name":"ameie","last_name":"Anonymous","address_line_1":"lome","city":"lome","postal_code":"","country":"Togo","phone":"9862356","address":"lome"}	pickup		\N	\N	9862356	anonymouscompte4@gmail.com	ameie Anonymous	\N	\N	\N	mobile_money	failed	\N	\N	\N	\N	Erreur paiement: Format de numéro de téléphone invalide	fr	web	\N	2026-08-20 08:28:00.917969+00	2026-08-20 08:28:00.938869+00	\N	d0347700-fecb-4416-8100-0f345271a171	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
ae440906-e044-480e-9578-3e28d0cf573b	AFM-20260820-2954	d0347700-fecb-4416-8100-0f345271a171	e7137b19-4a66-47b5-9c4a-365e4b2a450a	processing	2550000.00	0.00	0.00	0.00	2550000.00	FCFA	\N	0.00	{"first_name":"ameie","last_name":"Anonymous","address_line_1":"lome","city":"lome","postal_code":"","country":"TG","phone":"98931017","address":"lome","coordinates":null}	{"address_id":"f03915db-ad5f-49bf-8c42-1e0a21d68e34"}	standard		\N	\N	98931017	anonymouscompte4@gmail.com	ameie Anonymous	\N	\N	\N	mobile_money	paid	2026-08-20 08:29:32.555752+00	\N	\N	\N	\N	fr	web	\N	2026-08-20 08:29:00.851778+00	2026-08-20 08:30:00.11652+00	\N	d0347700-fecb-4416-8100-0f345271a171	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: payment_config; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_config (id, payment_method, name, description, config, settings, is_enabled, is_test_mode, transaction_fee_percentage, transaction_fee_fixed, min_amount, max_amount, supported_countries, supported_currencies, icon_url, sort_order, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (id, payment_reference, order_id, customer_id, store_id, payment_method, status, amount, currency, exchange_rate, fee_amount, net_amount, provider_transaction_id, provider_reference, provider_response, provider_status, phone_number, operator, wallet_id, bank_name, account_number, account_holder, swift_code, iban, card_last_four, card_brand, card_type, initiated_at, processed_at, completed_at, expires_at, retry_count, last_retry_at, max_retries, webhook_data, webhook_received_at, webhook_verified, customer_notified, store_notified, notification_sent_at, reconciled, reconciled_at, reconciled_by, platform_commission, store_payout, payout_processed, payout_date, notes, failure_reason, metadata, customer_name, customer_email, customer_phone, tenant_id, created_at, updated_at, created_by, updated_by) FROM stdin;
078f1f19-a32e-47c5-9c3a-46d22e065835	FDP-1785346571037-ZE6ZXL	aa478773-365c-43b6-801e-ce1b26796c45	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	mobile_money	completed	100.00	XOF	1.000000	0.00	100.00	112232353	\N	{"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":112232353,"reference":"trx_qV0_1785346572034","amount":100,"description":"Commande AFM-20260729-0474 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":7393394,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"3d2dc575a309a648327973c1"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-07-29T17:36:12.034Z","updated_at":"2026-07-29T17:36:12.619Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":98922,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjIzMjM1MywiZXhwIjoxNzg1NDMyOTcyfQ.O2C5UwUhW_bOPRGzKlXaCOMznGpTt72F7JkkirPtmow","payment_url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjIzMjM1MywiZXhwIjoxNzg1NDMyOTcyfQ.O2C5UwUhW_bOPRGzKlXaCOMznGpTt72F7JkkirPtmow","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-28T15:29:17.866Z","updated_at":"2025-12-11T12:39:48.539Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjIzMjM1MywiZXhwIjoxNzg1NDMyOTczfQ.LYvXOijzq0ptvlNo0hIDCXGxw9jO9f_msnc9A0wfi3E","url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjIzMjM1MywiZXhwIjoxNzg1NDMyOTczfQ.LYvXOijzq0ptvlNo0hIDCXGxw9jO9f_msnc9A0wfi3E"}}	approved	+22892236069	mobile_money	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-29 17:36:13.553547+00	2026-07-29 17:44:21.166875+00	2026-07-29 17:44:21.166875+00	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-29 17:36:13.553547+00	2026-07-29 17:44:21.166875+00	\N	\N
05d7ed89-97c7-4e9f-9c49-72d9ec6d87a4	FDP-1785494315375-P6R7AQ	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	mobile_money	completed	100.00	XOF	1.000000	0.00	100.00	112258687	\N	{"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":112258687,"reference":"trx_GFM_1785494316331","amount":100,"description":"Commande AFM-20260731-8064 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":7393394,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"e2423176e3ea55d12c101597"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-07-31T10:38:36.330Z","updated_at":"2026-07-31T10:38:36.936Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":98922,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODY4NywiZXhwIjoxNzg1NTgwNzE3fQ.IPrWXjPvyPiZF3m3onOpcAhOW3Fce17FLY4xBjgExqM","payment_url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODY4NywiZXhwIjoxNzg1NTgwNzE3fQ.IPrWXjPvyPiZF3m3onOpcAhOW3Fce17FLY4xBjgExqM","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-28T15:29:17.866Z","updated_at":"2025-12-11T12:39:48.539Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODY4NywiZXhwIjoxNzg1NTgwNzE4fQ.WiXgEY9NwJbHZWu4GirQ49QjrHCh7md0QOCgODpyJ0I","url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODY4NywiZXhwIjoxNzg1NTgwNzE4fQ.WiXgEY9NwJbHZWu4GirQ49QjrHCh7md0QOCgODpyJ0I"}}	approved	+22892236069	mobile_money	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-31 10:38:38.977456+00	2026-07-31 10:39:08.420523+00	2026-07-31 10:39:08.420523+00	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-31 10:38:38.977456+00	2026-07-31 10:39:08.420523+00	\N	\N
847860eb-0ac1-4ee3-882c-118f0dfb08d4	FDP-1785493927407-WUBYH2	ecc0bb63-d8a5-4523-9532-928db9d395d8	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	mobile_money	cancelled	100.00	XOF	1.000000	0.00	100.00	112258562	\N	{"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":112258562,"reference":"trx_hmc_1785493928999","amount":100,"description":"Commande AFM-20260731-9547 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":7393394,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"5daf3ab03713d7234d24d3bc"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-07-31T10:32:08.999Z","updated_at":"2026-07-31T10:32:09.601Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":98922,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODU2MiwiZXhwIjoxNzg1NTgwMzMwfQ.fiZcu_DbHGu8xY5dahLLEo_Qh3ZAozJi-hUcEg1HaB8","payment_url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODU2MiwiZXhwIjoxNzg1NTgwMzMwfQ.fiZcu_DbHGu8xY5dahLLEo_Qh3ZAozJi-hUcEg1HaB8","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-28T15:29:17.866Z","updated_at":"2025-12-11T12:39:48.539Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODU2MiwiZXhwIjoxNzg1NTgwMzMwfQ.fiZcu_DbHGu8xY5dahLLEo_Qh3ZAozJi-hUcEg1HaB8","url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjI1ODU2MiwiZXhwIjoxNzg1NTgwMzMwfQ.fiZcu_DbHGu8xY5dahLLEo_Qh3ZAozJi-hUcEg1HaB8"}}	pending	+22892236069	mobile_money	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-31 10:32:10.693919+00	\N	\N	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	oui	\N	\N	\N	\N	\N	2026-07-31 10:32:10.693919+00	2026-08-05 17:20:45.875469+00	\N	\N
4d43357e-d213-4fb5-9653-0eab36c39e2b	COD-1786338699469-61XSXQ	08bdac10-117c-49b7-9389-c7c746948522	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	cash_on_delivery	pending	100.00	FCFA	1.000000	0.00	100.00	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:11:39.47153+00	\N	\N	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	85.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:11:39.47153+00	2026-08-10 05:11:39.47153+00	\N	\N
3b55c83b-c06f-4848-b2e5-cafd04ef085f	COD-1786339055967-18UWBX	9b538617-b9d2-458c-a7cd-36e26e26e21a	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	cash_on_delivery	pending	100.00	FCFA	1.000000	0.00	100.00	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:17:35.969017+00	\N	\N	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	85.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:17:35.969017+00	2026-08-10 05:17:35.969017+00	\N	\N
3fbfff29-19ad-4424-aac9-8e4489231609	COD-1786339170638-5J91Y4	aae8507f-f738-4f6b-a2bd-9ecde228bae8	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	cash_on_delivery	pending	100.00	FCFA	1.000000	0.00	100.00	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:19:30.63958+00	\N	\N	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	85.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:19:30.63958+00	2026-08-10 05:19:30.63958+00	\N	\N
a27bd08c-e5a2-430a-ab76-ae377d1ce749	COD-1786339266911-TADJ1G	0419a282-df7f-4eb0-9d93-5f4289d7fa59	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	cash_on_delivery	pending	100.00	FCFA	1.000000	0.00	100.00	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:21:06.912428+00	\N	\N	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	85.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-10 05:21:06.912428+00	2026-08-10 05:21:06.912428+00	\N	\N
4383cd59-e08a-4f32-b09b-dfc6140bf0c7	FDP-1786488075345-SZAUS9	b26ab73a-6159-450d-b52c-4daab4eb72ca	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	card	pending	45000.00	XOF	1.000000	0.00	45000.00	112470310	\N	{"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":112470310,"reference":"trx_mrM_1786488076546","amount":45000,"description":"Commande AFM-20260811-5530 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":7393394,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"3292b34962dff74f7ac58a8c"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-08-11T22:41:16.585Z","updated_at":"2026-08-11T22:41:17.153Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":98922,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjQ3MDMxMCwiZXhwIjoxNzg2NTc0NDc3fQ.qf_qr8Btlqz9ocC5xKsmfTSRyueI8GwXRyZ6h2AtNpY","payment_url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjQ3MDMxMCwiZXhwIjoxNzg2NTc0NDc3fQ.qf_qr8Btlqz9ocC5xKsmfTSRyueI8GwXRyZ6h2AtNpY","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":7393394,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":98922,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-06-12T16:38:26.081Z","updated_at":"2026-06-12T16:38:26.081Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-28T15:29:17.866Z","updated_at":"2025-12-11T12:39:48.539Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjQ3MDMxMCwiZXhwIjoxNzg2NTc0NDc3fQ.qf_qr8Btlqz9ocC5xKsmfTSRyueI8GwXRyZ6h2AtNpY","url":"https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExMjQ3MDMxMCwiZXhwIjoxNzg2NTc0NDc3fQ.qf_qr8Btlqz9ocC5xKsmfTSRyueI8GwXRyZ6h2AtNpY"}}	pending	+22892236069	card	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-11 22:41:18.093213+00	\N	\N	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-11 22:41:18.093213+00	2026-08-11 22:41:18.093213+00	\N	\N
fefda626-0eea-4d88-a0e7-7f2ef82c60bc	FDP-1787061413754-DGJEWK	dc115e33-0ae2-4e46-97b1-4687f52ac870	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	mobile_money	completed	45000.00	XOF	1.000000	0.00	45000.00	489653	\N	{"customer":{"klass":"v1/customer","id":113771,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-18T13:56:55.455Z","updated_at":"2026-08-18T13:56:55.455Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":489653,"reference":"trx_sTs_1787061415810","amount":45000,"description":"Commande AFM-20260818-5809 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":113771,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"cc2e22e4bcdb4a03f4061859"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-08-18T13:56:55.906Z","updated_at":"2026-08-18T13:56:56.007Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":22844,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1MywiZXhwIjoxNzg3MTQ3ODE2fQ.whUFeU6oYeRTljkUwVKR5gh-e50_znf2uAEouUOwhE8","payment_url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1MywiZXhwIjoxNzg3MTQ3ODE2fQ.whUFeU6oYeRTljkUwVKR5gh-e50_znf2uAEouUOwhE8","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":113771,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-18T13:56:55.455Z","updated_at":"2026-08-18T13:56:55.455Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-27T21:26:23.618Z","updated_at":"2026-07-14T14:56:55.282Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"m","1":"o","2":"m","3":"o","4":"_","5":"t","6":"e","7":"s","8":"t"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1MywiZXhwIjoxNzg3MTQ3ODE2fQ.whUFeU6oYeRTljkUwVKR5gh-e50_znf2uAEouUOwhE8","url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1MywiZXhwIjoxNzg3MTQ3ODE2fQ.whUFeU6oYeRTljkUwVKR5gh-e50_znf2uAEouUOwhE8"}}	approved	+22892236069	mobile_money	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-18 13:56:56.550902+00	2026-08-18 13:57:26.119766+00	2026-08-18 13:57:26.119766+00	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-18 13:56:56.550902+00	2026-08-18 13:57:26.119766+00	\N	\N
24e304ee-3679-47bb-ac07-c065fc6f1043	FDP-1787061593909-L2TRIJ	13caf368-c501-4a45-a6ca-9b05b1a81b10	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	mobile_money	completed	35000.00	XOF	1.000000	0.00	35000.00	489656	\N	{"customer":{"klass":"v1/customer","id":113771,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-18T13:56:55.455Z","updated_at":"2026-08-18T13:56:55.455Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":489656,"reference":"trx__hI_1787061595340","amount":35000,"description":"Commande AFM-20260818-6461 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":113771,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"b83cb1a7c6c0e4e53d97b175"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-08-18T13:59:55.443Z","updated_at":"2026-08-18T13:59:55.547Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":22844,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1NiwiZXhwIjoxNzg3MTQ3OTk1fQ.e2yfPjd1hEgEfHs8FKWFEgtKxxca2ZF0zSK5mLKfNGU","payment_url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1NiwiZXhwIjoxNzg3MTQ3OTk1fQ.e2yfPjd1hEgEfHs8FKWFEgtKxxca2ZF0zSK5mLKfNGU","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":113771,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-18T13:56:55.455Z","updated_at":"2026-08-18T13:56:55.455Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-27T21:26:23.618Z","updated_at":"2026-07-14T14:56:55.282Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"m","1":"o","2":"m","3":"o","4":"_","5":"t","6":"e","7":"s","8":"t"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1NiwiZXhwIjoxNzg3MTQ3OTk2fQ.qfn8LSS4nGJnR2wlhW33q3JZ2-uhLzz7PqkDrfj6_Dc","url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ4OTY1NiwiZXhwIjoxNzg3MTQ3OTk2fQ.qfn8LSS4nGJnR2wlhW33q3JZ2-uhLzz7PqkDrfj6_Dc"}}	approved	+22892236069	mobile_money	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-18 13:59:56.158437+00	2026-08-18 14:00:08.346463+00	2026-08-18 14:00:08.346463+00	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-18 13:59:56.158437+00	2026-08-18 14:00:08.346463+00	\N	\N
a4ebf518-4f0a-484e-8bb6-1ecbfbee9c44	FDP-1787200123653-0PUILF	6fe051ae-fe85-4187-abdc-7e847c65f4d8	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	mobile_money	completed	35000.00	XOF	1.000000	0.00	35000.00	490584	\N	{"customer":{"klass":"v1/customer","id":113771,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-18T13:56:55.455Z","updated_at":"2026-08-18T13:56:55.455Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":490584,"reference":"trx_hME_1787200125351","amount":35000,"description":"Commande AFM-20260820-6349 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":113771,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"f9c140bf76372c74e4f80e5f"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-08-20T04:28:45.441Z","updated_at":"2026-08-20T04:28:45.535Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":22844,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDU4NCwiZXhwIjoxNzg3Mjg2NTI1fQ.UnHWkvHqdjChihUCzateCSy9_k0QhKbH2n-Ny3e7GXM","payment_url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDU4NCwiZXhwIjoxNzg3Mjg2NTI1fQ.UnHWkvHqdjChihUCzateCSy9_k0QhKbH2n-Ny3e7GXM","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":113771,"firstname":"Juste","lastname":"MOI","full_name":"Juste MOI","email":"moijuste755@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-18T13:56:55.455Z","updated_at":"2026-08-18T13:56:55.455Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-27T21:26:23.618Z","updated_at":"2026-07-14T14:56:55.282Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"m","1":"o","2":"m","3":"o","4":"_","5":"t","6":"e","7":"s","8":"t"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDU4NCwiZXhwIjoxNzg3Mjg2NTI2fQ.l3LJMnh1oRV_gxMyr8LokN-X-G00cHslrYyhS9vc0Nw","url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDU4NCwiZXhwIjoxNzg3Mjg2NTI2fQ.l3LJMnh1oRV_gxMyr8LokN-X-G00cHslrYyhS9vc0Nw"}}	approved	+22892236069	mobile_money	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-20 04:28:46.100302+00	2026-08-20 04:29:00.081805+00	2026-08-20 04:29:00.081805+00	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-20 04:28:46.100302+00	2026-08-20 04:29:00.081805+00	\N	\N
bda1a2bd-d06b-493a-966d-efaf857e868f	FDP-1787214540929-56VKOA	ae440906-e044-480e-9578-3e28d0cf573b	d0347700-fecb-4416-8100-0f345271a171	\N	mobile_money	completed	2550000.00	XOF	1.000000	0.00	2550000.00	490632	\N	{"customer":{"klass":"v1/customer","id":114177,"firstname":"ameie","lastname":"Anonymous","full_name":"ameie Anonymous","email":"anonymouscompte4@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-20T08:29:06.435Z","updated_at":"2026-08-20T08:29:06.435Z","deleted_at":null},"transaction":{"klass":"v1/transaction","id":490632,"reference":"trx_aV0_1787214547518","amount":2550000,"description":"Commande AFM-20260820-2954 - AfrikMode","callback_url":"http://localhost:3001/api/payments/callback/fedapay","status":"pending","customer_id":114177,"currency_id":1,"mode":null,"operation":"payment","metadata":{"expire_schedule_jobid":"a2ee7adf291caed1732b3ec9"},"commission":null,"fees":null,"fixed_commission":0,"amount_transferred":null,"created_at":"2026-08-20T08:29:07.596Z","updated_at":"2026-08-20T08:29:07.684Z","approved_at":null,"canceled_at":null,"declined_at":null,"refunded_at":null,"transferred_at":null,"deleted_at":null,"last_error_code":null,"custom_metadata":null,"amount_debited":null,"receipt_url":null,"payment_method_id":null,"sub_accounts_commissions":null,"transaction_key":null,"merchant_reference":null,"account_id":22844,"balance_id":null,"payment_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDYzMiwiZXhwIjoxNzg3MzAwOTQ3fQ.KJjREl148XcghPRhrcJX2rjS5s8YpMnhAY3wKxA4XgY","payment_url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDYzMiwiZXhwIjoxNzg3MzAwOTQ3fQ.KJjREl148XcghPRhrcJX2rjS5s8YpMnhAY3wKxA4XgY","flags":[],"to_be_transferred_at":null,"customer":{"klass":"v1/customer","id":114177,"firstname":"ameie","lastname":"Anonymous","full_name":"ameie Anonymous","email":"anonymouscompte4@gmail.com","account_id":22844,"phone_number_id":null,"metadata":{},"custom_metadata":null,"created_at":"2026-08-20T08:29:06.435Z","updated_at":"2026-08-20T08:29:06.435Z","deleted_at":null},"currency":{"klass":"v1/currency","id":1,"name":"FCFA","iso":"XOF","code":952,"prefix":null,"suffix":"CFA","div":1,"default":true,"created_at":"2018-05-27T21:26:23.618Z","updated_at":"2026-07-14T14:56:55.282Z","modes":[{"0":"m","1":"t","2":"n"},{"0":"c","1":"y","2":"b","3":"e","4":"r","5":"s","6":"o","7":"u","8":"r","9":"c","10":"e"},{"0":"m","1":"o","2":"o","3":"v"},{"0":"m","1":"t","2":"n","3":"_","4":"c","5":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"t","6":"g"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"s","8":"n"},{"0":"f","1":"r","2":"e","3":"e","4":"_","5":"s","6":"n"},{"0":"a","1":"i","2":"r","3":"t","4":"e","5":"l","6":"_","7":"n","8":"e"},{"0":"t","1":"o","2":"g","3":"o","4":"c","5":"e","6":"l"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"m","8":"l"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n"},{"0":"m","1":"t","2":"n","3":"_","4":"e","5":"c","6":"w"},{"0":"e","1":"c","2":"o","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"o","1":"r","2":"a","3":"b","4":"a","5":"n","6":"k","7":"_","8":"t","9":"p","10":"e"},{"0":"u","1":"b","2":"a"},{"0":"s","1":"t","2":"r","3":"i","4":"p","5":"e","6":"_","7":"g","8":"w"},{"0":"u","1":"b","2":"a","3":"_","4":"a","5":"t","6":"m"},{"0":"b","1":"m","2":"o"},{"0":"m","1":"t","2":"n","3":"_","4":"o","5":"p","6":"e","7":"n","8":"_","9":"c","10":"i"},{"0":"s","1":"b","2":"i","3":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"s","6":"n"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"b","6":"f"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"b","8":"f"},{"0":"c","1":"o","2":"r","3":"i","4":"s","5":"_","6":"m","7":"o","8":"n","9":"e","10":"y"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"d","6":"i","7":"r","8":"e","9":"c","10":"t","11":"_","12":"c","13":"i"},{"0":"m","1":"y","2":"_","3":"f","4":"e","5":"d","6":"a"},{"0":"g","1":"i","2":"m","3":"_","4":"u","5":"e","6":"m","7":"o","8":"a","9":"_","10":"c","11":"a","12":"r","13":"d"},{"0":"b","1":"a","2":"n","3":"k","4":"_","5":"t","6":"r","7":"a","8":"n","9":"s","10":"f","11":"e","12":"r"},{"0":"m","1":"o","2":"m","3":"o","4":"_","5":"t","6":"e","7":"s","8":"t"},{"0":"w","1":"a","2":"v","3":"e","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"m","1":"o","2":"o","3":"v","4":"_","5":"c","6":"i","7":"_","8":"h","9":"u","10":"b"},{"0":"o","1":"r","2":"a","3":"n","4":"g","5":"e","6":"_","7":"c","8":"i","9":"_","10":"h","11":"u","12":"b"}]}},"token":{"token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDYzMiwiZXhwIjoxNzg3MzAwOTQ4fQ.837HEAlrawAdhhjpu05V-D5FecQg5CTb8gvaV49vUdo","url":"https://sandbox-process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjQ5MDYzMiwiZXhwIjoxNzg3MzAwOTQ4fQ.837HEAlrawAdhhjpu05V-D5FecQg5CTb8gvaV49vUdo"}}	approved	98931017	mobile_money	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-20 08:29:07.654539+00	2026-08-20 08:29:32.518797+00	2026-08-20 08:29:32.518797+00	\N	0	\N	3	\N	\N	f	f	f	\N	f	\N	\N	0.00	0.00	f	\N	\N	\N	\N	\N	\N	\N	\N	2026-08-20 08:29:07.654539+00	2026-08-20 08:29:32.518797+00	\N	\N
\.


--
-- Data for Name: platform_revenue_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.platform_revenue_transactions (id, source_type, source_id, vendor_id, amount, currency, transaction_type, status, payment_method, reference, description, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: platform_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.platform_settings (id, key, category, name, description, value, value_type, default_value, validation_rules, is_required, is_public, "group", sort_order, created_at, updated_at) FROM stdin;
d7ad1747-9687-443f-8466-aaadfca84e0a	site_logo	appearance	Logo principal	Logo principal du site	/assets/logo.png	file	/assets/logo.png	\N	f	t	\N	1	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
a648d3d3-b568-4da2-85fa-70e5e25badd5	site_logo_dark	appearance	Logo mode sombre	Logo pour le mode sombre	/assets/logo-dark.png	file	/assets/logo-dark.png	\N	f	t	\N	2	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
9f0b9e6b-5f7d-41f7-bc06-c1605a8cfd79	site_favicon	appearance	Favicon	Icône du site (favicon)	/assets/favicon.ico	file	/assets/favicon.ico	\N	f	t	\N	3	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
17d44155-b884-484d-bd75-91a0088ff829	site_name	appearance	Nom du site	Nom affiché du site	AfrikMode	string	AfrikMode	\N	t	t	\N	4	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
50fb1c6c-d2b6-49e7-a80d-33ffd0012f19	primary_color	appearance	Couleur primaire	Couleur principale du thème	#E91E63	string	#E91E63	\N	t	t	\N	10	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
8737d007-5d04-4b63-95c3-ba833bc96358	secondary_color	appearance	Couleur secondaire	Couleur secondaire du thème	#9C27B0	string	#9C27B0	\N	t	t	\N	11	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
80ae45e8-3d4f-4554-8f01-03d27b9336ad	accent_color	appearance	Couleur d'accent	Couleur d'accentuation	#FF4081	string	#FF4081	\N	f	t	\N	12	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
7255281f-2f38-4d81-a819-cc69a4661e9c	hero_title	appearance	Titre hero	Titre principal de la page d'accueil	Découvrez la Mode Africaine	string	Découvrez la Mode Africaine	\N	f	t	\N	20	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
78164587-c5d6-4fc1-8378-55798a5e7383	hero_subtitle	appearance	Sous-titre hero	Sous-titre de la page d'accueil	Les plus beaux vêtements et accessoires africains	string	Les plus beaux vêtements et accessoires africains	\N	f	t	\N	21	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
69e10ff9-88b6-4b24-bea5-0abb4e7589d2	hero_image	appearance	Image hero	Image de fond de la section hero	/assets/hero.jpg	file	/assets/hero.jpg	\N	f	t	\N	22	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
4fa3ab69-445a-4d65-a82c-4296a372af13	layout_mode	appearance	Mode d'affichage	Thème clair, sombre ou automatique	light	string	light	\N	f	t	\N	30	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
f6327476-a1fe-4e19-9102-50943c9880bf	footer_text	appearance	Texte du footer	Texte de copyright du footer	© 2025 AfrikMode. Tous droits réservés.	string	© 2025 AfrikMode. Tous droits réservés.	\N	f	t	\N	40	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
52cc9a78-fbab-472f-a5c8-ee05c219a515	social_facebook	appearance	Facebook	Lien Facebook	https://facebook.com/afrikmode	string		\N	f	t	\N	50	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
f73ee44a-d2e0-4501-af3f-cac07abf7b01	social_instagram	appearance	Instagram	Lien Instagram	https://instagram.com/afrikmode	string		\N	f	t	\N	51	2026-07-28 11:36:54.13755+00	2026-07-28 11:36:54.13755+00
\.


--
-- Data for Name: product_attribute_options; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_attribute_options (id, attribute, value, label, created_at, updated_at) FROM stdin;
1	fabric_type	wax	Wax	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
2	fabric_type	bazin	Bazin	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
3	fabric_type	ankara	Ankara	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
4	fabric_type	kente	Kente	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
5	fabric_type	bogolan	Bogolan (Mud Cloth)	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
6	fabric_type	aso-oke	Aso-Oke	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
7	fabric_type	shweshwe	Shweshwe	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
8	fabric_type	kitenge	Kitenge	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
9	fabric_type	dashiki	Dashiki	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
10	fabric_type	coton	Coton	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
11	fabric_type	soie	Soie	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
12	fabric_type	lin	Lin	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
13	fabric_type	satin	Satin	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
14	fabric_type	dentelle	Dentelle	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
15	fabric_type	autre	Autre	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
16	gender_target	unisexe	Unisexe	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
17	gender_target	femme	Femme	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
18	gender_target	homme	Homme	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
19	gender_target	fille	Fille	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
20	gender_target	garcon	Garçon	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
21	age_group	adulte	Adulte	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
22	age_group	adolescent	Adolescent	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
23	age_group	enfant	Enfant	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
24	age_group	bebe	Bébé	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
25	season	toute_saison	Toute saison	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
26	season	ete	Été	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
27	season	hiver	Hiver	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
28	season	printemps	Printemps	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
29	season	automne	Automne	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
30	occasion	quotidien	Quotidien	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
31	occasion	travail	Travail	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
32	occasion	ceremonie	Cérémonie	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
33	occasion	mariage	Mariage	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
34	occasion	fete	Fête	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
35	occasion	traditionnel	Événement traditionnel	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
36	occasion	sportif	Sportif	2026-07-29 15:42:57.481939+00	2026-07-29 15:42:57.481939+00
37	fabric_type	simple_pagne	simple pagne	2026-07-29 17:01:28.600813+00	2026-07-29 17:01:28.600813+00
38	fabric_type	wax_hollandais_100	wax hollandais 100%	2026-08-18 13:49:53.279839+00	2026-08-18 13:49:53.279839+00
\.


--
-- Data for Name: product_reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_reviews (id, product_id, customer_id, order_id, rating, title, comment, media_urls, status, moderation_notes, moderated_by, moderated_at, verified_purchase, purchase_variant, helpful_count, not_helpful_count, seller_response, seller_response_date, seller_response_by, tenant_id, created_at, updated_at, deleted_at, report_count) FROM stdin;
674adda6-3ab9-4843-b5ca-fc31364cc64c	f4d2a23e-33de-4197-afcc-8883b2f93865	09385b79-fc00-4648-b4d4-ae44bacc917a	13caf368-c501-4a45-a6ca-9b05b1a81b10	4	\N	parfait	[]	published	\N	\N	\N	t	\N	0	0	\N	\N	\N	\N	2026-08-18 15:39:49.327597+00	2026-08-18 15:39:49.327597+00	\N	0
f16e36e7-babb-4427-9926-82dc87ecc5f9	944796b8-e9bb-4dec-9d29-2ebcec44eec0	f7812243-a376-4319-923f-894880223069	\N	5	Magnifique !	La robe est encore plus belle en vrai. Le tissu wax est de très bonne qualité et la coupe met vraiment en valeur. Je recommande à 100 % !	\N	published	\N	\N	\N	t	\N	7	0	\N	\N	\N	\N	2026-08-02 06:00:13.171145+00	2026-08-02 06:00:13.171145+00	\N	0
9d2dd9db-630e-4c60-867c-482015e58490	944796b8-e9bb-4dec-9d29-2ebcec44eec0	607a8d69-c29a-4a5e-81ad-40cbfdb3fe8e	\N	4	Très satisfait	Achetée pour ma femme, elle est ravie. Livraison rapide à Lomé. Je retire une étoile car la taille est un peu juste, prenez une taille au-dessus.	\N	published	\N	\N	\N	t	\N	4	0	\N	\N	\N	\N	2026-08-08 06:00:13.171145+00	2026-08-08 06:00:13.171145+00	\N	0
1e135c5e-c5d1-44f3-b740-9c36a9b19b48	944796b8-e9bb-4dec-9d29-2ebcec44eec0	62ba2f96-545c-4ace-8bc7-927fe7151428	\N	5	Coup de cœur	Portée à un mariage, tout le monde m'a demandé où je l'avais trouvée. Les finitions sont impeccables.	\N	published	\N	\N	\N	t	\N	9	0	\N	\N	\N	\N	2026-08-14 06:00:13.171145+00	2026-08-14 06:00:13.171145+00	\N	0
b8079a5f-c080-49a0-bf84-e0233785fbdb	f4d2a23e-33de-4197-afcc-8883b2f93865	86fe3292-d8c3-429b-afb2-e9fc2dcc00b2	\N	5	Superbe qualité	Commandée depuis l'étranger, arrivée bien emballée. Les couleurs sont éclatantes, exactement comme sur les photos.	\N	published	\N	\N	\N	t	\N	5	0	\N	\N	\N	\N	2026-08-11 06:00:13.171145+00	2026-08-11 06:00:13.171145+00	\N	0
2ac3eb77-b14b-4734-9649-ecd5f3e61668	f4d2a23e-33de-4197-afcc-8883b2f93865	f7812243-a376-4319-923f-894880223069	\N	4	Très jolie robe	La coupe asymétrique est originale et élégante. Petit bémol sur le délai de livraison, mais le vendeur a été très réactif par message.	\N	published	\N	\N	\N	t	\N	2	0	\N	\N	\N	\N	2026-08-16 06:00:13.171145+00	2026-08-16 06:00:13.171145+00	\N	0
082bb884-feae-4642-af68-65ae98d1af07	cfa76d55-5e06-49d1-ab16-ded26b1a7995	607a8d69-c29a-4a5e-81ad-40cbfdb3fe8e	\N	5	Excellent dashiki	Le tissu est épais et confortable, parfait pour les grandes occasions comme pour tous les jours. Taille bien.	\N	published	\N	\N	\N	t	\N	6	0	\N	\N	\N	\N	2026-07-30 06:00:13.171145+00	2026-07-30 06:00:13.171145+00	\N	0
709ba93c-2326-48b4-97b5-b8a84e461855	cfa76d55-5e06-49d1-ab16-ded26b1a7995	62ba2f96-545c-4ace-8bc7-927fe7151428	\N	4	Beau produit	Offert à mon frère, il le porte tout le temps. Bon rapport qualité-prix.	\N	published	\N	\N	\N	t	\N	3	0	\N	\N	\N	\N	2026-08-06 06:00:13.171145+00	2026-08-06 06:00:13.171145+00	\N	0
cadac7c5-e76a-43f4-9d1c-99ffdc3f2296	cfa76d55-5e06-49d1-ab16-ded26b1a7995	86fe3292-d8c3-429b-afb2-e9fc2dcc00b2	\N	3	Correct	Le produit est bien mais la couleur est légèrement différente de la photo. Service client réactif cependant.	\N	published	\N	\N	\N	t	\N	1	0	\N	\N	\N	\N	2026-08-13 06:00:13.171145+00	2026-08-13 06:00:13.171145+00	\N	0
4ea6d8cb-d9fe-4561-bbd6-b9c1f6267738	9fcfcee4-867c-4b8f-91b6-abf06609524a	f7812243-a376-4319-923f-894880223069	\N	5	Sublime	Un travail artisanal remarquable. Chaque perle est parfaitement posée. Je l'offre en cadeau et c'est toujours un succès.	\N	published	\N	\N	\N	t	\N	8	0	\N	\N	\N	\N	2026-08-04 06:00:13.171145+00	2026-08-04 06:00:13.171145+00	\N	0
1aab77c7-780f-4800-a0ba-b2f4b8c14486	9fcfcee4-867c-4b8f-91b6-abf06609524a	62ba2f96-545c-4ace-8bc7-927fe7151428	\N	5	Artisanat authentique	On sent le fait-main de qualité. Livré avec un joli emballage. Bravo à l'artisan !	\N	published	\N	\N	\N	t	\N	5	0	\N	\N	\N	\N	2026-08-17 06:00:13.171145+00	2026-08-17 06:00:13.171145+00	\N	0
8e9ef375-1655-4b4a-a220-a7c68838a76a	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	86fe3292-d8c3-429b-afb2-e9fc2dcc00b2	\N	4	Bon achat	Très bon rapport qualité-prix. Le tissu est agréable à porter même en saison chaude.	\N	published	\N	\N	\N	t	\N	2	0	\N	\N	\N	\N	2026-08-10 06:00:13.171145+00	2026-08-10 06:00:13.171145+00	\N	0
74bedf9b-6daa-45b3-b122-11ae794c8c69	1afcc04d-571a-4317-bdb5-6051e92f8e3e	607a8d69-c29a-4a5e-81ad-40cbfdb3fe8e	\N	5	Très beau bracelet	Fidèle aux photos, solide et élégant. Ma commande est arrivée en 2 jours.	\N	published	\N	\N	\N	t	\N	3	0	\N	\N	\N	\N	2026-08-12 06:00:13.171145+00	2026-08-12 06:00:13.171145+00	\N	0
54f68428-ca44-445f-8c33-3f947f1033fe	9aba5962-cd22-404e-bb70-b8358e06783d	f7812243-a376-4319-923f-894880223069	\N	5	Parfaite pour les cérémonies	Coupe sirène très flatteuse, tissu de qualité. J'ai reçu énormément de compliments.	\N	published	\N	\N	\N	t	\N	6	0	\N	\N	\N	\N	2026-08-15 06:00:13.171145+00	2026-08-15 06:00:13.171145+00	\N	0
48623928-af14-4bbe-8422-9987c4498847	b6702770-8d0b-4948-b379-3661a9bb5a3d	62ba2f96-545c-4ace-8bc7-927fe7151428	\N	4	Élégante et confortable	Achetée pour mon mari, coupe moderne et tissu doux. Repassage facile.	\N	published	\N	\N	\N	t	\N	2	0	\N	\N	\N	\N	2026-08-09 06:00:13.171145+00	2026-08-09 06:00:13.171145+00	\N	0
bf2acde8-e205-4aa5-91e7-2f1073b92786	b7c042ed-8b70-4a8f-af0b-d71159e42663	607a8d69-c29a-4a5e-81ad-40cbfdb3fe8e	\N	5	Complet de grande classe	Porté à la cérémonie de mon fils, un vrai succès. Les coutures sont solides et le tombé est parfait.	\N	published	\N	\N	\N	t	\N	4	0	\N	\N	\N	\N	2026-08-18 06:00:13.171145+00	2026-08-18 06:00:13.171145+00	\N	0
\.


--
-- Data for Name: product_variants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_variants (id, product_id, sku, barcode, name, color, color_hex, size, material, pattern, custom_attributes, price, compare_at_price, cost_price, stock_quantity, reserved_quantity, low_stock_threshold, track_inventory, allow_backorders, weight, dimensions, shipping_dimensions, images, primary_image, status, available, "position", sales_count, total_revenue, views_count, created_at, updated_at, deleted_at, created_by, updated_by) FROM stdin;
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (id, name, slug, description, short_description, sku, barcode, store_id, category_id, price, compare_at_price, cost_price, currency, fabric_type, fabric_origin, cultural_significance, care_instructions, dimensions, weight, colors_available, sizes_available, materials, stock_quantity, reserved_quantity, low_stock_threshold, track_inventory, allow_backorders, status, featured, customizable, images, videos, primary_image, requires_shipping, shipping_weight, shipping_dimensions, fragile, meta_title, meta_description, meta_keywords, translations, views_count, sales_count, total_revenue, average_rating, reviews_count, wishlist_count, artisan_name, artisan_story, artisan_location, attributes, variants, seasons, occasions, tags, tenant_id, created_at, updated_at, deleted_at, created_by, updated_by, deleted_by, vendor_id) FROM stdin;
e31fcaec-0ee4-4fa6-98b0-b14008448aec	Pantalon Wax Fleuri « Flora »	pantalon-wax-fleuri-flora	Pantalon large fleuri, taille haute confortable. Patron et finition soignés.	Pantalon large fleuri, taille haute confortable. Patron et finition soignés.	AFR-PAN-001	\N	00000000-1111-1111-1111-111111111111	11111111-1111-1111-1111-111111111111	22000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	28	0	5	t	f	active	f	f	["/uploads/products/pantalon-fleuri-1.jpg"]	\N	/uploads/products/pantalon-fleuri-1.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.743+00	2026-07-28 12:48:09.743+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
6ca40a47-273d-4905-a996-97b2c65f8879	Chemise Wax « Kilimandjaro »	chemise-wax-kilimandjaro	Chemise en wax aux motifs géométriques bruns et orange. Style affirmé au quotidien.	Chemise en wax aux motifs géométriques bruns et orange. Style affirmé au quotidien.	AFR-HOM-011	\N	00000000-3333-3333-3333-333333333333	8539879a-8c8c-4291-98fe-92bafe33903b	25000.00	30000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	19	0	5	t	f	active	f	f	["/uploads/products/87f21adc-6038-42de-8061-158005cc4ee7.jpeg"]	\N	/uploads/products/87f21adc-6038-42de-8061-158005cc4ee7.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.757+00	2026-07-28 12:48:09.757+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
c95ac82c-9d63-4b9e-9507-8ab1f8b7be0d	Chemise « Bande Kente »	chemise-bande-kente	Chemise noire rehaussée d'une bande kente tissée. L'alliance du sobre et du traditionnel.	Chemise noire rehaussée d'une bande kente tissée. L'alliance du sobre et du traditionnel.	AFR-HOM-012	\N	00000000-3333-3333-3333-333333333333	8539879a-8c8c-4291-98fe-92bafe33903b	27500.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	19	0	5	t	f	active	f	f	["/uploads/products/bfdbafdf-22d6-4fcd-8951-332f0fbbc442.jpeg"]	\N	/uploads/products/bfdbafdf-22d6-4fcd-8951-332f0fbbc442.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.763+00	2026-07-28 12:48:09.763+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
65b4d2a3-e365-4b5d-b4f7-34ebcc28252d	Chemise Défilé « Rose Wax »	chemise-defile-rose-wax	Chemise rose à empiècements wax, vue sur les podiums. Pour l'homme moderne et audacieux.	Chemise rose à empiècements wax, vue sur les podiums. Pour l'homme moderne et audacieux.	AFR-HOM-013	\N	00000000-3333-3333-3333-333333333333	8539879a-8c8c-4291-98fe-92bafe33903b	29000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	37	0	5	t	f	active	f	f	["/uploads/products/e489ccfe-d8cb-48eb-8d85-c47c2b14120d.jpeg"]	\N	/uploads/products/e489ccfe-d8cb-48eb-8d85-c47c2b14120d.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.772+00	2026-07-28 12:48:09.772+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
0bd632ae-33f6-42e1-9a73-dc15d00ba786	Ensemble Couple « Keilan »	ensemble-couple-keilan	Ensemble assorti pour couple en kente vert et orange : tenue complète homme et femme pour vos cérémonies.	Ensemble assorti pour couple en kente vert et orange : tenue complète homme et femme pour vos cérémonies.	AFR-HOM-015	\N	00000000-3333-3333-3333-333333333333	428ff990-de0e-4fa5-adcf-5d2d7db3b556	95000.00	110000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	41	0	5	t	f	active	t	f	["/uploads/products/0e1d9957-46b7-4789-8d2d-a22ae76a3177.jpg","/uploads/products/36316032-06e8-44cb-a6a7-beb644b588e8.jpg","/uploads/products/95f6ae90-48e4-42ee-9e9a-2a3b75a4d892.jpg"]	\N	/uploads/products/0e1d9957-46b7-4789-8d2d-a22ae76a3177.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.789+00	2026-07-28 12:48:09.789+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
646a4405-f372-4c40-8495-1e712fcd9104	Ensemble Duo « Harmonie »	ensemble-duo-harmonie	Duo élégant noir et wax : tunique homme et robe femme coordonnées.	Duo élégant noir et wax : tunique homme et robe femme coordonnées.	AFR-HOM-016	\N	00000000-3333-3333-3333-333333333333	428ff990-de0e-4fa5-adcf-5d2d7db3b556	88000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	29	0	5	t	f	active	f	f	["/uploads/products/db546150-c239-4f8e-98ea-8a406f38ff61.jpeg"]	\N	/uploads/products/db546150-c239-4f8e-98ea-8a406f38ff61.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.797+00	2026-07-28 12:48:09.797+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
cdf327c5-d835-43c5-8d9a-e73616a821b3	Tenue Traditionnelle « Petit Prince »	tenue-petit-prince	Tenue traditionnelle rayée pour garçon avec chapeau et canne. Adorable pour les cérémonies.	Tenue traditionnelle rayée pour garçon avec chapeau et canne. Adorable pour les cérémonies.	AFR-ENF-001	\N	00000000-4444-4444-4444-444444444444	02a83f06-dd28-4a8c-b0fd-6fac3844e34e	25000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	42	0	5	t	f	active	t	f	["/uploads/products/376070cf-578e-4def-8c02-e25fffe5b6f8.jpeg","/uploads/products/ecec33f0-93cb-407c-9c3f-4bcc8523601d.jpeg"]	\N	/uploads/products/376070cf-578e-4def-8c02-e25fffe5b6f8.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.806+00	2026-07-28 12:48:09.806+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
054adc9c-c0de-4105-b6b0-fd619f06ba96	Agbada Enfant « Ankara »	agbada-enfant-ankara	Agbada trois pièces en ankara coloré pour garçon. Le petit roi de la fête.	Agbada trois pièces en ankara coloré pour garçon. Le petit roi de la fête.	AFR-ENF-002	\N	00000000-4444-4444-4444-444444444444	02a83f06-dd28-4a8c-b0fd-6fac3844e34e	28000.00	33000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	31	0	5	t	f	active	f	f	["/uploads/products/418033d9-7a79-455d-9067-1177fd585f63.jpeg"]	\N	/uploads/products/418033d9-7a79-455d-9067-1177fd585f63.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.812+00	2026-07-28 12:48:09.812+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
26a10df8-f592-4b8d-8a87-91f8c7c6a1a3	Ensemble Complet "Sankofa"	ensemble-complet-sankofa	Ensemble 2 pièces composé d'un haut et d'une jupe assortie en tissu wax premium. Le motif Sankofa rappelle l'importance de se souvenir de ses racines tout en avançant vers l'avenir.	Ensemble 2 pièces en wax premium avec motif Sankofa	AFR-ENS-002	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	46691.00	77396.00	\N	FCFA	Wax Premium	Côte d'Ivoire	{"fr":"Sankofa enseigne qu'il n'est pas mal de revenir en arrière pour récupérer ce qui a été oublié","en":"Sankofa teaches that it is not wrong to go back and retrieve what was forgotten"}	Lavage délicat, repassage à température moyenne	\N	\N	["Bleu royal","Bordeaux","Vert émeraude"]	["S","M","L","XL","XXL"]	["100% Coton Wax Premium"]	17	0	5	t	f	active	t	t	["/uploads/products/07363c28-a562-48ca-ac3f-1778d735d463.jpeg","/uploads/products/15948c22-05fd-436b-9c18-5a2d1049c7a7.jpeg","/uploads/products/3801d3a3-95bc-429d-aae5-5aaf32518ffe.jpeg","/uploads/products/fa5a1587-45e3-435f-bd03-377ad7f5980f.jpeg"]	\N	/uploads/products/07363c28-a562-48ca-ac3f-1778d735d463.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	12	0.00	0.00	0	0	Fatou Bamba	\N	\N	\N	\N	\N	["bureau","église","cérémonie"]	["ensemble","sankofa","premium","côte d'ivoire"]	\N	2026-07-28 11:38:09.87671+00	2026-07-28 12:48:09.595+00	\N	\N	\N	\N	\N
9aba5962-cd22-404e-bb70-b8358e06783d	Robe Sirène « Ama »	robe-sirene-ama	Robe sirène à volants spectaculaires en wax, pour marquer les grandes occasions.	Robe sirène à volants spectaculaires en wax, pour marquer les grandes occasions.	AFR-ROB-021	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	47000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	28	0	5	t	f	active	f	f	["/uploads/products/robe-sirene-1.jpg"]	\N	/uploads/products/robe-sirene-1.jpg	t	\N	\N	f	\N	\N	\N	\N	2	0	0.00	5.00	1	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.738+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
e85dc0a6-fe6d-4de2-a20f-bfbb7b8b4306	Ensemble Garçon « Dandy »	ensemble-garcon-dandy	Chemise blanche et pantalon wax rayé, chapeau et lunettes : le style dandy pour vos petits.	Chemise blanche et pantalon wax rayé, chapeau et lunettes : le style dandy pour vos petits.	AFR-ENF-003	\N	00000000-4444-4444-4444-444444444444	02a83f06-dd28-4a8c-b0fd-6fac3844e34e	23000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	42	0	5	t	f	active	f	f	["/uploads/products/428fa3b8-b63f-415b-85b5-9b7729e74407.jpeg"]	\N	/uploads/products/428fa3b8-b63f-415b-85b5-9b7729e74407.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.817+00	2026-07-28 12:48:09.817+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
ee906caa-351d-4494-8b62-72f4fca15c38	Chemise & Pantalon Wax Garçon	chemise-pantalon-wax-garcon	Ensemble chemise blanche et pantalon en wax pour garçon. Confortable et chic.	Ensemble chemise blanche et pantalon en wax pour garçon. Confortable et chic.	AFR-ENF-004	\N	00000000-4444-4444-4444-444444444444	02a83f06-dd28-4a8c-b0fd-6fac3844e34e	19500.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	21	0	5	t	f	active	f	f	["/uploads/products/ec4b2f9c-25c3-4a14-a277-e2910ed22c0a.jpeg"]	\N	/uploads/products/ec4b2f9c-25c3-4a14-a277-e2910ed22c0a.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.83+00	2026-07-28 12:48:09.83+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
90265767-01d0-4c51-be96-fdeb256b45c9	Duo Enfants « Océan »	duo-enfants-ocean	Chemise wax bleue pour garçon et robe sirène bleue pour fille. Fraîcheur assortie.	Chemise wax bleue pour garçon et robe sirène bleue pour fille. Fraîcheur assortie.	AFR-ENF-006	\N	00000000-4444-4444-4444-444444444444	497c83c5-25d4-4ccd-a742-cd29bdf82b45	42000.00	48000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	44	0	5	t	f	active	f	f	["/uploads/products/4096c1dd-f940-4029-9435-d626e6beb3ba.jpg"]	\N	/uploads/products/4096c1dd-f940-4029-9435-d626e6beb3ba.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.858+00	2026-07-28 12:48:09.858+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
12a2bf9e-4f7b-4c2f-b064-0f80d7b056f4	Tissu Wax Bleu Royal « XO »	tissu-wax-bleu-royal-xo	Tissu wax premium bleu royal au motif « XO », 6 yards. Idéal pour robes, ensembles et chemises sur mesure.	Tissu wax premium bleu royal au motif « XO », 6 yards. Idéal pour robes, ensembles et chemises sur mesure.	TIS-KEN-001	\N	00000000-2222-2222-2222-222222222222	8b31e677-4190-4220-9a68-f2a5876c610c	20986.00	\N	\N	FCFA	Kente	Ghana	{"fr":"Tissu royal Akan, chaque motif et couleur a une signification spirituelle et sociale","en":"Royal Akan cloth, each pattern and color has spiritual and social significance"}	Lavage à la main uniquement, séchage à plat	{"length":200,"width":15}	250.00	["Traditionnels multiples"]	\N	["Soie","Coton","Rayonne"]	15	0	5	t	f	active	t	f	["/uploads/products/6f6f4508-86bb-47dd-8a6e-75b82c349702.jpeg"]	\N	/uploads/products/6f6f4508-86bb-47dd-8a6e-75b82c349702.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	17	0.00	0.00	0	0	Koffi Mensah	Maître tisseur traditionnel, héritier de 4 générations de tisserands	Kpalimé, Togo	\N	\N	\N	["cérémonie","mariage","graduation"]	["kente","tissage","ghana","traditionnel","royal"]	\N	2026-07-28 11:38:09.87671+00	2026-07-28 12:48:09.612+00	\N	\N	\N	\N	\N
46fb42a8-6a90-4ab1-ac5f-e01198d32e38	Agbada Cérémonie "Dignité"	agbada-ceremonie-dignite	Agbada traditionnel pour homme, brodé à la main avec des motifs symbolisant la dignité et le respect. Parfait pour les cérémonies importantes.	Agbada traditionnel brodé main pour cérémonies	ELE-AGB-003	\N	00000000-3333-3333-3333-333333333333	8539879a-8c8c-4291-98fe-92bafe33903b	95449.00	187879.00	\N	FCFA	Bazin brodé	Niger	\N	\N	\N	\N	["Blanc crème","Bleu royal","Noir"]	["M","L","XL","XXL","XXXL"]	["Bazin Riche","Broderie dorée"]	5	0	5	t	f	active	t	t	["/uploads/products/87312cca-12e5-47d1-ab6f-a7f59e7cc3f7.jpeg"]	\N	/uploads/products/87312cca-12e5-47d1-ab6f-a7f59e7cc3f7.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	8	0.00	0.00	0	0	Aïsha Diallo	\N	\N	\N	\N	\N	["mariage","baptême","cérémonie religieuse"]	["agbada","homme","cérémonie","broderie","niger"]	\N	2026-07-28 11:38:09.87671+00	2026-07-28 12:48:09.632+00	\N	\N	\N	\N	\N
23082f65-0482-4070-883c-a7b056943f4e	Pagne Wax « Big Grade » Noir & Blanc	pagne-wax-big-grade-noir-blanc	Pagne wax « Big Grade » à motifs géométriques noir et blanc, 6 yards. Qualité supérieure pour toutes vos créations.	Pagne wax « Big Grade » à motifs géométriques noir et blanc, 6 yards. Qualité supérieure pour toutes vos créations.	TIS-BOG-002	\N	00000000-2222-2222-2222-222222222222	8b31e677-4190-4220-9a68-f2a5876c610c	26318.00	\N	\N	FCFA	Bogolan	Mali	{"fr":"Tissu de terre, utilisé traditionnellement pour les rites de passage","en":"Earth cloth, traditionally used for rites of passage"}	Lavage doux, éviter les détergents chimiques	\N	\N	["Brun et blanc","Ocre et noir"]	\N	["Coton","Pigments naturels","Argile"]	7	0	5	t	f	active	t	f	["/uploads/products/pagne-bigrade-1.jpg"]	\N	/uploads/products/pagne-bigrade-1.jpg	t	\N	\N	f	\N	\N	\N	\N	0	10	0.00	0.00	0	0	Koffi Mensah	\N	\N	\N	\N	\N	["décoration","vêtement traditionnel","art"]	["bogolan","mali","naturel","terre","ancestral"]	\N	2026-07-28 11:38:09.87671+00	2026-07-28 12:58:21.374+00	\N	\N	\N	\N	\N
60916e1d-9a8f-415b-bb03-61df28949a72	Boubou Émeraude	boubou-emeraude	Boubou ample vert émeraude à motifs noirs, coupe fluide et élégante. Confort absolu pour toutes les occasions.	Boubou ample vert émeraude à motifs noirs, coupe fluide et élégante. Confort absolu pour toutes les occasions.	AFR-ROB-010	\N	00000000-1111-1111-1111-111111111111	59af1496-d741-4ddd-a683-e07d51f46d15	45000.00	55000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	15	0	5	t	f	active	t	f	["/uploads/products/12bfebaa-45b1-40be-bb44-2adaab6fa936.jpeg","/uploads/products/d839cdc1-d216-433b-bba9-37d261b15012.jpeg"]	\N	/uploads/products/12bfebaa-45b1-40be-bb44-2adaab6fa936.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.651+00	2026-07-28 12:48:09.651+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
464ca040-bc54-446d-ad81-7e37c0bc0f2d	Robe Longue « Nuit d'Ivoire »	robe-nuit-divoire	Robe longue évasée en wax noir et blanc, manches volantées. Élégance intemporelle au quotidien.	Robe longue évasée en wax noir et blanc, manches volantées. Élégance intemporelle au quotidien.	AFR-ROB-011	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	38500.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	24	0	5	t	f	active	f	f	["/uploads/products/442f960f-47a1-453f-aa99-eed49465331a.jpeg","/uploads/products/7dbb6cb3-ec4d-480c-89f5-7435b5a68d55.jpeg"]	\N	/uploads/products/442f960f-47a1-453f-aa99-eed49465331a.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.668+00	2026-07-28 12:48:09.668+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
19d09f8a-0856-4bef-aff6-dd8a47b50799	Robe Maxi « Soleil de Lomé »	robe-soleil-de-lome	Robe maxi en wax rouge et noir, silhouette affirmée. Une pièce forte de la collection.	Robe maxi en wax rouge et noir, silhouette affirmée. Une pièce forte de la collection.	AFR-ROB-012	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	42000.00	49900.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	38	0	5	t	f	active	t	f	["/uploads/products/5cb0b2d8-ac78-4f78-86ba-49649d3ebf3e.jpeg","/uploads/products/8f0e39c9-59cc-4099-b935-7c8190b18ec6.jpeg"]	\N	/uploads/products/5cb0b2d8-ac78-4f78-86ba-49649d3ebf3e.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.673+00	2026-07-28 12:48:09.673+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
5b8f3c1c-f60f-406a-ae25-686c40bcd873	Robe Wax « Savane »	robe-wax-savane	Robe longue aux tons bruns de la savane, coupe droite et raffinée, avec son sac assorti.	Robe longue aux tons bruns de la savane, coupe droite et raffinée, avec son sac assorti.	AFR-ROB-013	\N	00000000-3333-3333-3333-333333333333	0997a356-aa7d-488a-8489-98a4bee6026e	36000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	23	0	5	t	f	active	f	f	["/uploads/products/619357f6-a31b-4c44-82e1-11e8ffe87ea8.jpeg"]	\N	/uploads/products/619357f6-a31b-4c44-82e1-11e8ffe87ea8.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.679+00	2026-07-28 12:48:09.679+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
d2d0cfc7-f1af-4f87-928c-0603949757a0	Robe « Terre Cuite »	robe-terre-cuite	Robe longue dégradé orange et brun, motifs traditionnels. Chaleur et élégance réunies.	Robe longue dégradé orange et brun, motifs traditionnels. Chaleur et élégance réunies.	AFR-ROB-014	\N	00000000-3333-3333-3333-333333333333	0997a356-aa7d-488a-8489-98a4bee6026e	39500.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	32	0	5	t	f	active	f	f	["/uploads/products/64acbe2d-6660-4145-b2da-fd9fd4b7ac34.jpeg"]	\N	/uploads/products/64acbe2d-6660-4145-b2da-fd9fd4b7ac34.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.685+00	2026-07-28 12:48:09.685+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
f38f3a4e-7842-4e66-91e6-f1452cbee8a7	Robe « Minuit Étoilé »	robe-minuit-etoile	Robe longue noire à motifs clairs, fluide et féminine, accompagnée de son sac à main.	Robe longue noire à motifs clairs, fluide et féminine, accompagnée de son sac à main.	AFR-ROB-015	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	37500.00	45000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	16	0	5	t	f	active	f	f	["/uploads/products/65b5a2bc-1440-4e74-9856-5d922c6fcbf1.jpeg","/uploads/products/9e485423-703e-4c50-a69d-b180988ead33.jpeg"]	\N	/uploads/products/65b5a2bc-1440-4e74-9856-5d922c6fcbf1.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.692+00	2026-07-28 12:48:09.692+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
9958cfed-b0b7-470f-98ed-ef8cf28ae914	Robe « Élégance de Kara »	robe-elegance-kara	Robe longue à motifs noir et blanc, manches courtes élégantes, portée avec sac assorti.	Robe longue à motifs noir et blanc, manches courtes élégantes, portée avec sac assorti.	AFR-ROB-017	\N	00000000-3333-3333-3333-333333333333	0997a356-aa7d-488a-8489-98a4bee6026e	41500.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	36	0	5	t	f	active	f	f	["/uploads/products/3a56816b-faae-460d-99aa-15f42c0a7955.jpeg"]	\N	/uploads/products/3a56816b-faae-460d-99aa-15f42c0a7955.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.709+00	2026-07-28 12:48:09.709+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
3505b5b9-eef4-43f3-8435-b8e9a5e007f7	Robe Courte « Fesso »	robe-courte-fesso	Robe courte en wax rouge et noir, coupe ajustée et moderne. Parfaite pour vos sorties.	Robe courte en wax rouge et noir, coupe ajustée et moderne. Parfaite pour vos sorties.	AFR-ROB-018	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	28000.00	35000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	15	0	5	t	f	active	f	f	["/uploads/products/9c576d28-5daa-4f66-b4e9-54c318ba65c0.jpeg"]	\N	/uploads/products/9c576d28-5daa-4f66-b4e9-54c318ba65c0.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.72+00	2026-07-28 12:48:09.72+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
61a49a90-39c3-42de-ad75-ef4d7f5fa2f6	Robe Volantée « Cannelle »	robe-volantee-cannelle	Robe longue cannelle à épaules volantées, motifs traditionnels revisités.	Robe longue cannelle à épaules volantées, motifs traditionnels revisités.	AFR-ROB-019	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	43000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	16	0	5	t	f	active	f	f	["/uploads/products/c99dc154-d7a1-41b4-9da9-caec200745c6.jpeg"]	\N	/uploads/products/c99dc154-d7a1-41b4-9da9-caec200745c6.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.726+00	2026-07-28 12:48:09.726+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
a7e39333-46d2-4585-830d-f798ee424ad4	Tenue de Cérémonie « Corail Royal »	tenue-ceremonie-corail-royal	Tenue de cérémonie traditionnelle rouge avec parure de perles de corail. La majesté du mariage traditionnel.	Tenue de cérémonie traditionnelle rouge avec parure de perles de corail. La majesté du mariage traditionnel.	AFR-ROB-020	\N	00000000-3333-3333-3333-333333333333	0997a356-aa7d-488a-8489-98a4bee6026e	85000.00	99000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	17	0	5	t	f	active	t	f	["/uploads/products/3887f3dd-bb6f-486f-a2ab-d9bf8b04109a.jpg","/uploads/products/489e2a5e-f57e-400a-a7c5-e878c4ac1e87.jpg","/uploads/products/ff8de4a8-fe87-4edd-b9a1-3b026ba58c25.jpg"]	\N	/uploads/products/3887f3dd-bb6f-486f-a2ab-d9bf8b04109a.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.732+00	2026-07-28 12:48:09.732+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
08cf8538-0677-458f-a8d0-db0467872024	Duo Enfants « Prestige Noir »	duo-enfants-prestige-noir	Duo élégant en noir et wax pour enfants : chemise garçon et robe sirène fille.	Duo élégant en noir et wax pour enfants : chemise garçon et robe sirène fille.	AFR-ENF-007	\N	00000000-4444-4444-4444-444444444444	497c83c5-25d4-4ccd-a742-cd29bdf82b45	44000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	35	0	5	t	f	active	f	f	["/uploads/products/6d6bdbf3-9028-4842-993b-d89716266a26.jpg"]	\N	/uploads/products/6d6bdbf3-9028-4842-993b-d89716266a26.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.863+00	2026-07-28 12:48:09.863+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
4792097f-6f03-4ce3-83f7-2d15d7bd78b8	Parure Corail « Reine Naa »	parure-corail-reine-naa	Grande parure en perles de corail véritable avec pendentifs dorés. Portée par les reines.	Grande parure en perles de corail véritable avec pendentifs dorés. Portée par les reines.	AFR-BIJ-010	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	65000.00	75000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	[]	\N	26	0	5	t	f	active	t	f	["/uploads/products/5c638ac1-e1cf-475b-9b9e-5adfdc9b2a6d.jpeg","/uploads/products/51cbbc38-82e6-47ad-8d20-1ce018ade701.jpeg"]	\N	/uploads/products/5c638ac1-e1cf-475b-9b9e-5adfdc9b2a6d.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.87+00	2026-07-28 12:48:09.87+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
76060f56-9ba5-458d-927f-90ea89555576	Parure Corail « Oba »	parure-corail-oba	Parure corail aux grosses perles : collier, bracelet et boucles d'oreilles de cérémonie.	Parure corail aux grosses perles : collier, bracelet et boucles d'oreilles de cérémonie.	AFR-BIJ-011	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	58000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	[]	\N	35	0	5	t	f	active	f	f	["/uploads/products/f99cec0e-be28-48cf-905b-91f768e6de35.jpeg","/uploads/products/b2586f24-dc5b-4d50-8d65-1a2d792aaaa2.jpeg"]	\N	/uploads/products/f99cec0e-be28-48cf-905b-91f768e6de35.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.875+00	2026-07-28 12:48:09.875+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
23f2c883-f2bc-4326-8c4f-796579652522	Parure Perles & Or « Kayan »	parure-perles-or-kayan	Parure raffinée en perles blanches et éléments dorés. Éclat garanti pour la mariée.	Parure raffinée en perles blanches et éléments dorés. Éclat garanti pour la mariée.	AFR-BIJ-012	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	52000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	[]	\N	23	0	5	t	f	active	f	f	["/uploads/products/65fd3096-7cac-48cd-8737-fa07849f9e8b.jpg","/uploads/products/76bc789b-dd4f-4b13-b317-6d9ff1604c45.jpg"]	\N	/uploads/products/65fd3096-7cac-48cd-8737-fa07849f9e8b.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.879+00	2026-07-28 12:48:09.879+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
f4b39e95-689a-40eb-95d9-0503a3da6f2e	Parure Mariage « Kunda »	parure-mariage-kunda	Parure de mariage perles et or : collier multi-rangs, boucles et accessoires assortis.	Parure de mariage perles et or : collier multi-rangs, boucles et accessoires assortis.	AFR-BIJ-013	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	48000.00	56000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	[]	\N	39	0	5	t	f	active	f	f	["/uploads/products/c46c407e-6635-48f3-ba90-4fdb185b35d4.jpg"]	\N	/uploads/products/c46c407e-6635-48f3-ba90-4fdb185b35d4.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.886+00	2026-07-28 12:48:09.886+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
b883467d-9af5-46a7-9ee8-e7ee5687ddf1	Collier Cascade Turquoise	collier-cascade-turquoise	Long collier multi-rangs en perles dégradées turquoise et vertes. Pièce artisanale unique.	Long collier multi-rangs en perles dégradées turquoise et vertes. Pièce artisanale unique.	AFR-BIJ-014	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	32000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	[]	\N	35	0	5	t	f	active	f	f	["/uploads/products/880511f4-f855-4039-982c-7146ecc7f152.jpeg"]	\N	/uploads/products/880511f4-f855-4039-982c-7146ecc7f152.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.891+00	2026-07-28 12:48:09.891+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
d84c68dd-accb-47cf-bd47-a059bb20fe1c	Boucles d'Oreilles Wax « Ashanti »	boucles-oreilles-wax-ashanti	Collection de boucles d'oreilles en tissu wax et kente. Légères et colorées.	Collection de boucles d'oreilles en tissu wax et kente. Légères et colorées.	AFR-BIJ-016	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	15000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	[]	\N	33	0	5	t	f	active	f	f	["/uploads/products/boucles-wax-1.jpg"]	\N	/uploads/products/boucles-wax-1.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.905+00	2026-07-28 12:48:09.905+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
7c1d6e82-eae7-452c-961c-5adfd3bdc373	Sandales Perlées « Massaï »	sandales-perlees-massai	Sandales artisanales ornées de perles multicolores montantes. Confort et tradition à chaque pas.	Sandales artisanales ornées de perles multicolores montantes. Confort et tradition à chaque pas.	AFR-CHA-001	\N	00000000-4444-4444-4444-444444444444	41fc38c4-685c-4abd-96fa-bf4d71083182	30000.00	36000.00	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	30	0	5	t	f	active	t	f	["/uploads/products/sandales-perlees-1.jpg"]	\N	/uploads/products/sandales-perlees-1.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.911+00	2026-07-28 12:48:09.911+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
53e64813-f2e4-4bd8-91e5-af3ba692cf81	Robe Wax « Azur »	robe-wax-azur	Robe longue sans manches en wax bleu azur. Fraîcheur et distinction pour vos journées ensoleillées.	Robe longue sans manches en wax bleu azur. Fraîcheur et distinction pour vos journées ensoleillées.	AFR-ROB-016	\N	00000000-3333-3333-3333-333333333333	0997a356-aa7d-488a-8489-98a4bee6026e	40000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	30	0	5	t	f	active	t	f	["/uploads/products/73a528d9-2970-4143-a67a-ee0af86fd98f.jpeg","/uploads/products/9174c8e9-ca1e-4c91-bbe8-d100904eeee3.jpeg"]	\N	/uploads/products/73a528d9-2970-4143-a67a-ee0af86fd98f.jpeg	t	\N	\N	f	\N	\N	\N	\N	1	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.703+00	2026-07-28 12:48:09.703+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
1afcc04d-571a-4317-bdb5-6051e92f8e3e	Bracelet Perlé « Ewe »	bracelet-perle-ewe	Bracelet tissé en perles aux couleurs panafricaines. Fait main par nos artisans.	Bracelet tissé en perles aux couleurs panafricaines. Fait main par nos artisans.	AFR-BIJ-015	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	12000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	[]	\N	38	0	5	t	f	active	f	f	["/uploads/products/82f6a33d-b13d-43f0-9ec1-e9672863be66.jpeg"]	\N	/uploads/products/82f6a33d-b13d-43f0-9ec1-e9672863be66.jpeg	t	\N	\N	f	\N	\N	\N	\N	2	0	0.00	5.00	1	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.896+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
c51e9a23-5658-45bb-8c5d-5beb080d7571	Duo Enfants « Gala »	duo-enfants-gala	Costume bleu pour garçon et robe sirène dorée pour fille : le duo parfait pour les grands événements.	Costume bleu pour garçon et robe sirène dorée pour fille : le duo parfait pour les grands événements.	AFR-ENF-005	\N	00000000-4444-4444-4444-444444444444	497c83c5-25d4-4ccd-a742-cd29bdf82b45	45000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	29	0	5	t	f	active	f	f	["/uploads/products/3f3a8041-305c-41d8-8e3b-6e0a7efed3ad.jpg"]	\N	/uploads/products/3f3a8041-305c-41d8-8e3b-6e0a7efed3ad.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.847+00	2026-07-28 12:48:09.847+00	\N	\N	\N	\N	d3040047-6d55-46af-8b3e-6219b2ccae2e
b7c042ed-8b70-4a8f-af0b-d71159e42663	Complet Wax « Sahel »	complet-wax-sahel	Complet homme en wax brodé rouge et bleu : tunique et pantalon assortis. Prestance garantie.	Complet homme en wax brodé rouge et bleu : tunique et pantalon assortis. Prestance garantie.	AFR-HOM-010	\N	00000000-3333-3333-3333-333333333333	428ff990-de0e-4fa5-adcf-5d2d7db3b556	55000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	39	0	5	t	f	active	t	f	["/uploads/products/29001e98-1c2b-4c6a-9b97-87663d854506.jpeg"]	\N	/uploads/products/29001e98-1c2b-4c6a-9b97-87663d854506.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	5.00	1	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.75+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
b6702770-8d0b-4948-b379-3661a9bb5a3d	Chemise Wax Classique « Atelier »	chemise-wax-classique-atelier	Chemise en wax coupe classique, cousue main dans notre atelier. Un basique indispensable.	Chemise en wax coupe classique, cousue main dans notre atelier. Un basique indispensable.	AFR-HOM-014	\N	00000000-3333-3333-3333-333333333333	8539879a-8c8c-4291-98fe-92bafe33903b	24000.00	\N	\N	FCFA	\N	\N	\N	\N	\N	\N	[]	["S","M","L","XL"]	\N	29	0	5	t	f	active	f	f	["/uploads/products/chemise-mannequin-1.jpg"]	\N	/uploads/products/chemise-mannequin-1.jpg	t	\N	\N	f	\N	\N	\N	\N	0	0	0.00	4.00	1	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-28 12:48:09.78+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	0b06c2cf-a793-4d1b-862c-0522f8c9950e
9fcfcee4-867c-4b8f-91b6-abf06609524a	Collier Perles d'Afrique	collier-perles-afrique	Magnifique collier artisanal en perles africaines traditionnelles, chaque perle raconte l'histoire du continent.	Collier artisanal en perles africaines traditionnelles	AFR-BIJ-003	\N	00000000-1111-1111-1111-111111111111	9e1d9e74-51e6-4692-83a0-7c727a20772c	18127.00	\N	\N	FCFA	Perles	Ghana	\N	\N	\N	\N	["Multicolore","Bleu et blanc","Rouge et or"]	\N	["Perles en verre","Fil de coton ciré"]	42	0	5	t	f	active	f	t	["/uploads/products/695f18fb-3804-48c1-ac96-0df19eca9ece.jpg","/uploads/products/d48a9963-d5ae-4b8f-a769-481da84b7f19.jpg"]	\N	/uploads/products/695f18fb-3804-48c1-ac96-0df19eca9ece.jpg	t	100.00	\N	t	\N	\N	\N	\N	1	32	0.00	5.00	2	0	Fatou Bamba	\N	\N	\N	\N	\N	["quotidien","soirée","cadeau"]	["bijoux","perles","ghana","artisanal"]	\N	2026-07-28 11:38:09.87671+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	\N
cfa76d55-5e06-49d1-ab16-ded26b1a7995	Dashiki Moderne "Ubuntu"	dashiki-moderne-ubuntu	Dashiki revisité dans un style contemporain, alliant tradition et modernité. Le motif Ubuntu célèbre la philosophie africaine de l'interconnexion humaine.	Dashiki contemporain avec motif Ubuntu traditionnel	ELE-DAS-002	\N	00000000-3333-3333-3333-333333333333	8539879a-8c8c-4291-98fe-92bafe33903b	35160.00	\N	\N	FCFA	Coton imprimé	Sénégal	{"fr":"Ubuntu : \\"Je suis parce que nous sommes\\" - philosophie africaine de l'humanité partagée","en":"Ubuntu: \\"I am because we are\\" - African philosophy of shared humanity"}	\N	\N	\N	["Multicolore traditionnel","Bleu et blanc","Rouge et noir"]	["S","M","L","XL","XXL"]	["100% Coton"]	27	0	5	t	f	active	f	f	["/uploads/products/28c91ac6-208d-47cb-b662-9fcc0a6776b2.jpeg"]	\N	/uploads/products/28c91ac6-208d-47cb-b662-9fcc0a6776b2.jpeg	t	\N	\N	f	\N	\N	\N	\N	1	20	0.00	4.00	3	0	Aïsha Diallo	\N	\N	\N	\N	\N	["décontracté","festival","weekend"]	["dashiki","ubuntu","moderne","sénégal"]	\N	2026-07-28 11:38:09.87671+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	\N
ae987881-aa28-4cbc-a79b-5c25e983462a	Caftan de Soirée "Royalty"	caftan-soiree-royalty	Caftan luxueux en tissu brodé à la main, inspiré des tenues royales africaines. Parfait pour les grandes occasions et les événements prestigieux.	Caftan luxueux brodé main pour grandes occasions	ELE-CAF-001	\N	00000000-3333-3333-3333-333333333333	59af1496-d741-4ddd-a683-e07d51f46d15	92058.00	143733.00	\N	FCFA	Broderie sur Bazin	Mali	{"fr":"Inspiré des tenues portées par la royauté africaine traditionnelle","en":"Inspired by traditional African royal attire"}	Nettoyage à sec uniquement, manipulation délicate	\N	\N	["Or et Noir","Bleu et Argent","Bordeaux et Or"]	["M","L","XL","XXL"]	["Bazin Riche","Fil doré","Broderie à la main"]	9	0	5	t	f	active	t	t	["/uploads/products/2fdf6983-4e42-4e28-b849-5ba35751bb23.jpeg","/uploads/products/305ebf91-4285-441a-a4c3-6092b1438d95.jpeg","/uploads/products/c5d4b419-ae20-495e-9dd3-c3c54b05a953.jpeg","/uploads/products/d7f9efe8-a8cc-4276-876b-c5d3b254869b.jpeg"]	\N	/uploads/products/2fdf6983-4e42-4e28-b849-5ba35751bb23.jpeg	t	\N	\N	f	\N	\N	\N	\N	0	9	0.00	0.00	0	0	Aïsha Diallo	Maître brodeuse formée aux techniques traditionnelles maliennes	\N	\N	\N	\N	["mariage","gala","réception officielle"]	["caftan","luxe","broderie","royauté","mali"]	\N	2026-07-28 11:38:09.87671+00	2026-07-28 12:48:09.602+00	\N	\N	\N	\N	\N
944796b8-e9bb-4dec-9d29-2ebcec44eec0	Robe Wax Élégante "Akwaba"	robe-wax-elegante-akwaba	Magnifique robe en tissu wax authentique, parfaite pour les occasions spéciales. Coupe moderne qui met en valeur la silhouette féminine tout en conservant l'élégance traditionnelle africaine.	Robe wax moderne et élégante pour occasions spéciales	AFR-ROB-001	\N	00000000-1111-1111-1111-111111111111	0997a356-aa7d-488a-8489-98a4bee6026e	39960.00	71988.00	\N	FCFA	Wax	Ghana	{"fr":"Le motif \\"Akwaba\\" signifie \\"Bienvenue\\" en Akan et symbolise l'hospitalité","en":"The \\"Akwaba\\" pattern means \\"Welcome\\" in Akan and symbolizes hospitality"}	Lavage à la main à l'eau froide, séchage à l'ombre	{"length":120,"width":60}	350.00	["Rouge","Bleu","Vert","Orange"]	["S","M","L","XL"]	["100% Coton Wax"]	30	0	5	t	f	active	t	t	["/uploads/products/24474454-38b6-4c50-85bb-e298d56fb5a8.jpg","/uploads/products/4c4d12e6-d875-4a37-9f39-5e34b531707e.jpg","/uploads/products/7ad85377-5d94-4d20-92af-1fe633772ff2.jpg","/uploads/products/ffdd66f2-f663-4055-b239-7f24fe8fca70.jpg"]	\N	/uploads/products/24474454-38b6-4c50-85bb-e298d56fb5a8.jpg	t	400.00	\N	f	Robe Wax Élégante Akwaba - Mode Africaine	Découvrez notre magnifique robe en wax authentique, parfaite pour vos occasions spéciales.	\N	\N	248	19	0.00	4.67	3	35	Fatou Bamba	Créatrice passionnée formée à l'école de mode de Lomé	Lomé, Togo	{"style":"Moderne","occasion":"Soirée","saison":"Toute saison"}	\N	["printemps","été","automne","hiver"]	["mariage","soirée","cérémonie","festival"]	["wax","robe","élégant","ghana","akwaba"]	\N	2026-07-28 11:38:09.87671+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	\N
c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	Vetement femme classe	vetement-femme-classe	Un vetement pour homme cousu disponible en tout taille veillez juste faire votre choixUn vetement pour homme cousu disponible en tout taille veillez juste faire votre choixUn vetement pour homme cousu disponible en tout taille veillez juste faire votre choixUn vetement pour homme cousu disponible en tout taille veillez juste faire votre choixUn vetement pour homme cousu disponible en tout taille veillez juste faire votre choixUn vetement pour homme cousu disponible en tout taille veillez juste faire votre choixUn vetement pour homme cousu disponible en tout taille veillez juste faire votre choixUn vetement pour homme cousu disponible en tout taille veillez juste faire votre choix	Un vetement pour homme cousu disponible en tout taille veillez juste faire votre choix	VET-9907	\N	5158f446-3597-45c1-9c8d-a5d6a79c7be3	59af1496-d741-4ddd-a683-e07d51f46d15	100.00	3500.00	\N	FCFA	simple_pagne	\N	\N	\N	{"length":0,"width":0,"height":0}	\N	[]	[]	[]	30	0	5	f	f	active	f	f	["products/5d427dbc-8d9d-416d-8b3a-0f1d8a7c3590.jpeg","products/3115a8ba-4b29-4b94-a473-ceef9f306e68.jpeg","products/833141fa-4e57-4ad1-b2b0-b1bd0c1fba51.jpeg","products/ce6f3330-a6af-49a2-ad39-0162587d75b0.jpeg","products/1368f6c5-c3de-4650-bbbf-a9234799dccf.jpeg"]	\N	products/5d427dbc-8d9d-416d-8b3a-0f1d8a7c3590.jpeg	t	\N	\N	f	\N	\N	\N	\N	8	2	0.00	4.00	1	0	\N	\N	\N	\N	\N	["toute_saison"]	["quotidien"]	[]	\N	2026-07-29 17:02:33.394+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	07eae51f-0bc3-433f-9042-321af621ab3a
f4d2a23e-33de-4197-afcc-8883b2f93865	Robe Ankara Asymétrique "Adaeze"	robe-ankara-asymetrique-adaeze	Cette robe midi confectionnée en tissu wax hollandais 100% coton met en valeur les courbes avec sa coupe asymétrique et sa ceinture cintrée. Doublure intérieure en satin pour un confort optimal toute la journée. Fermeture éclair invisible au dos, manches courtes structurées. Idéale pour mariages, baptêmes et événements festifs.	Robe midi en wax authentique, coupe asymétrique, parfaite pour cérémonies et sorties chics.	ROB-4080	\N	0c922948-915e-485c-9ef1-63764dcc2cfd	0997a356-aa7d-488a-8489-98a4bee6026e	35000.00	42000.00	\N	FCFA	wax_hollandais_100	\N	\N	\N	{"length":0,"width":0,"height":0}	\N	["rouge","blanc","vert","marron"]	["S","M","L","XL","XXL"]	[]	16	0	5	f	f	active	f	f	["products/b4ee4c25-50ab-4326-ba8f-5ca079e94e6f.jpg","products/1719f461-ac02-45d2-949d-257dfe82f792.jpg","products/2d2ad107-e08b-4e74-bd7b-0f25a0e46c9b.jpg","products/c104a84e-e477-4087-a8f6-8c4a2efb1dbd.jpg","products/e92fd365-fc8b-48cb-b152-61a8146297ca.jpg"]	\N	products/b4ee4c25-50ab-4326-ba8f-5ca079e94e6f.jpg	t	\N	\N	f	\N	\N	\N	\N	17	0	0.00	4.33	3	0	\N	\N	\N	\N	\N	["toute_saison"]	["ceremonie"]	[]	\N	2026-08-18 13:51:45.999+00	2026-08-20 06:00:13.171145+00	\N	\N	\N	\N	aad7da1e-3331-45fd-a3ec-28566e36537f
a40d18c7-56e2-491b-ac1f-e3614a4a61a3	1. Robe en Wax — Vêtements Femmes	1-robe-en-wax-vetements-femmes	Description courte : Robe midi en wax authentique, coupe asymétrique, parfaite pour cérémonies et sorties chics.	Robe Ankara Asymétrique "Adaeze"	1RO-7672	\N	e7137b19-4a66-47b5-9c4a-365e4b2a450a	0997a356-aa7d-488a-8489-98a4bee6026e	850000.00	\N	\N	FCFA	\N	\N	\N	\N	{"length":0,"width":0,"height":0}	\N	[]	[]	[]	49	0	5	f	f	active	f	f	["products/44505d17-98aa-4809-b490-fdfaac419ff1.jpg","products/65d61d36-4262-4556-8dcd-0a5356064120.jpg","products/3f719249-6abb-4da5-97b1-90d2c04ab3a7.jpg","products/6cc1fed9-235a-4a02-8746-0aae0265f4ed.jpg","products/87cfecf4-a00f-4596-80bf-4b740c18362a.jpg"]	\N	products/44505d17-98aa-4809-b490-fdfaac419ff1.jpg	t	\N	\N	f	\N	\N	\N	\N	1	0	0.00	0.00	0	0	\N	\N	\N	\N	\N	["toute_saison"]	["quotidien"]	[]	\N	2026-08-20 08:24:22.828+00	2026-08-20 08:24:22.828+00	\N	\N	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a
\.


--
-- Data for Name: push_notification_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.push_notification_logs (id, user_id, fcm_token, notification_type, title, body, data, context, status, fcm_response, error_message, sent_at, delivered_at, clicked_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: referral_codes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.referral_codes (id, referrer_id, tenant_id, code, type, max_uses, current_uses, expires_at, referrer_bonus, referred_bonus, bonus_type, minimum_order_amount, requires_first_purchase, is_active, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: referral_rewards; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.referral_rewards (id, referral_id, user_id, tenant_id, reward_type, amount, currency, status, awarded_at, used_at, expires_at, external_reference, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: referrals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.referrals (id, referral_code_id, referrer_id, referred_id, tenant_id, status, referred_at, registered_at, first_purchase_at, bonus_awarded_at, referrer_bonus_awarded, referred_bonus_awarded, bonus_type, triggering_order_id, triggering_order_amount, source, campaign, tracking_data, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: report_exports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.report_exports (id, file_name, file_path, file_type, file_size, report_type, filters_used, generated_by, scheduled_report_id, status, expires_at, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: review_helpfulness; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.review_helpfulness (id, review_id, user_id, is_helpful, created_at) FROM stdin;
\.


--
-- Data for Name: review_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.review_reports (id, review_id, reporter_id, reason, status, reviewed_by, reviewed_at, admin_notes, tenant_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: scheduled_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.scheduled_reports (id, name, type, format, frequency, filters, recipients, created_by, is_active, last_generated_at, next_generation_at, generation_log, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: security_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.security_logs (id, user_id, event_type, event_category, description, metadata, ip_address, user_agent, session_id, result, risk_level, created_at) FROM stdin;
\.


--
-- Data for Name: shipping_rates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shipping_rates (id, zone_id, store_id, name, description, base_price, price_per_kg, price_per_km, free_shipping_threshold, max_weight_kg, max_dimensions_cm, estimated_days_min, estimated_days_max, is_active, sort_order, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: shipping_zones; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shipping_zones (id, name, description, country, regions, cities, postal_codes, zone_type, is_active, sort_order, created_at, updated_at, vendor_id) FROM stdin;
\.


--
-- Data for Name: stock_movements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stock_movements (id, product_id, variant_id, variant_sku, movement_type, quantity_change, quantity_before, quantity_after, reference_id, reference_type, reason, notes, created_by, created_at) FROM stdin;
23fdc88d-2719-4585-bb63-753603773373	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	\N	\N	adjustment	14	36	50	\N	\N	Réapprovisionnement test	\N	07eae51f-0bc3-433f-9042-321af621ab3a	2026-08-05 20:56:33.221+00
88d70c59-3b71-451f-bcec-f8d05118d56f	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	\N	\N	adjustment	-14	50	36	\N	\N	Ajustement manuel	\N	07eae51f-0bc3-433f-9042-321af621ab3a	2026-08-05 20:56:33.308+00
fb816412-742a-4308-92e8-347afd743173	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	\N	\N	adjustment	2	36	38	\N	\N	Ajustement manuel	\N	07eae51f-0bc3-433f-9042-321af621ab3a	2026-08-05 21:53:22.277+00
4eca0228-2a32-4c6f-8c42-25bf94139c5b	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	\N	\N	adjustment	-3	38	35	\N	\N	Ajustement manuel	\N	07eae51f-0bc3-433f-9042-321af621ab3a	2026-08-05 21:53:52.932+00
\.


--
-- Data for Name: stores; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stores (id, name, slug, description, short_description, owner_id, logo_url, banner_url, theme_color, brand_colors, email, phone, whatsapp, website, social_links, country, region, city, address, postal_code, latitude, longitude, business_registration_number, tax_number, business_type, status, is_verified, featured, commission_rate, return_policy, shipping_policy, privacy_policy, terms_conditions, translations, default_language, supported_languages, default_currency, accepted_currencies, payment_methods, total_orders, total_revenue, average_rating, total_reviews, total_products, followers_count, meta_title, meta_description, meta_keywords, opening_hours, timezone, tenant_id, created_at, updated_at, deleted_at, created_by, updated_by, deleted_by, application_number, documents) FROM stdin;
00000000-1111-1111-1111-111111111111	AfrikStyle by Fatou	afrikstyle-fatou	Boutique spécialisée dans la création de vêtements africains modernes. Fatou mélange tradition et tendances contemporaines pour créer des pièces uniques qui célèbrent la beauté de la mode africaine.	Mode africaine moderne et élégante par une créatrice passionnée	d3040047-6d55-46af-8b3e-6219b2ccae2e	/uploads/stores/afrikstyle-by-fatou-logo.svg	/uploads/products/07363c28-a562-48ca-ac3f-1778d735d463.jpeg	#8B2E2E	{"primary":"#8B2E2E","secondary":"#D9744F","accent":"#6B8E23","background":"#FFF9F6"}	fatou@afrikstyle.tg	+228 90 12 34 56	+228 90 12 34 56	https://afrikstyle.tg	{"facebook":"https://facebook.com/afrikstyle.fatou","instagram":"https://instagram.com/afrikstyle_fatou","tiktok":"https://tiktok.com/@afrikstyle_fatou"}	TG	Maritime	Lomé	Marché des Féticheurs, Hedzranawoé, Lomé	01BP234	6.13190000	1.22280000	TG-2021-AFR-001	TG-TAX-AFR-001	individual	active	t	t	8.50	Retours acceptés sous 14 jours en parfait état avec étiquettes.	Livraison gratuite à Lomé. Frais de port calculés selon la destination.	\N	\N	\N	fr	["fr","en"]	FCFA	["FCFA","EUR","USD"]	["tmoney","flooz","orange_money","cash_on_delivery"]	0	0.00	0.00	0	18	156	AfrikStyle by Fatou - Mode Africaine Moderne	Découvrez les créations uniques de Fatou: robes en wax, ensembles traditionnels revisités et mode africaine contemporaine.	["mode africaine","créatrice","wax","robes traditionnelles","Fatou Bamba"]	{"monday":{"open":"08:00","close":"18:00"},"tuesday":{"open":"08:00","close":"18:00"},"wednesday":{"open":"08:00","close":"18:00"},"thursday":{"open":"08:00","close":"18:00"},"friday":{"open":"08:00","close":"18:00"},"saturday":{"open":"08:00","close":"16:00"},"sunday":{"open":"10:00","close":"14:00"}}	Africa/Lome	\N	2026-07-28 11:38:09.865677+00	2026-07-29 18:18:53.802354+00	\N	\N	\N	\N	\N	\N
00000000-2222-2222-2222-222222222222	Tissages Traditionnels Koffi	tissages-koffi	Artisan tisseur spécialisé dans la création de textiles traditionnels authentiques. Koffi perpétue l'art ancestral du tissage avec des techniques transmises de génération en génération.	Textiles authentiques tissés à la main par un maître artisan	66dd13eb-c920-4d15-a88d-e448b5fe0b47	/uploads/stores/tissages-traditionnels-koffi-logo.svg	/uploads/products/6f6f4508-86bb-47dd-8a6e-75b82c349702.jpeg	#6B4423	{"primary":"#6B4423","secondary":"#8B6914","accent":"#D4AF37","background":"#FFF8DC"}	koffi@bogolan.tg	+228 90 23 45 67	+228 90 23 45 67	\N	{"facebook":"https://facebook.com/tissages.koffi","instagram":"https://instagram.com/tissages_koffi_authentic"}	TG	Plateaux	Kpalimé	Centre Artisanal, Kpalimé	02BP567	6.90000000	0.63330000	TG-2020-TIS-002	TG-TAX-TIS-002	individual	active	t	t	7.00	Articles sur mesure non échangeables. Défauts de fabrication remboursés.	Livraison par transporteur. Délai variable selon création.	\N	\N	\N	fr	["fr"]	FCFA	["FCFA","EUR"]	["mtn_money","cash_on_delivery","bank_transfer"]	0	0.00	0.00	0	2	89	Tissages Traditionnels Koffi - Artisan Maître Tisseur	Découvrez l'art authentique du tissage traditionnel avec Koffi Mensah, maître artisan de Kpalimé.	["tissage traditionnel","kente","bogolan","artisan","Kpalimé"]	{"monday":{"open":"07:00","close":"17:00"},"tuesday":{"open":"07:00","close":"17:00"},"wednesday":{"open":"07:00","close":"17:00"},"thursday":{"open":"07:00","close":"17:00"},"friday":{"open":"07:00","close":"17:00"},"saturday":{"open":"07:00","close":"15:00"},"sunday":"closed"}	Africa/Lome	\N	2026-07-28 11:38:09.865677+00	2026-07-29 18:18:53.820121+00	\N	\N	\N	\N	\N	\N
5158f446-3597-45c1-9c8d-a5d6a79c7be3	Afro Essence	afro-essence	Afro Essence est une boutique spécialisée dans les bijoux et les produits capillaires dédiés aux cheveux afro, aux locks, aux tresses et aux cheveux naturels. Nous sélectionnons des produits de qualité pour prendre soin de vos cheveux tout en mettant en valeur votre style avec des accessoires uniques. Notre objectif est de proposer des articles authentiques, tendance et accessibles, accompagnés d'un service fiable et d'une livraison soignée.	Bijoux et soins pour cheveux afro, locks et tresses.	07eae51f-0bc3-433f-9042-321af621ab3a	/uploads/stores/afro-essence-logo.svg	/uploads/products/5d427dbc-8d9d-416d-8b3a-0f1d8a7c3590.jpeg	#8B2E2E	\N	ameliekavege8@gmail.com	+22898931017	+22898931017	\N	\N	TG	\N	lomé	lomé togo adidogome	\N	\N	\N	\N	\N	individual	active	t	f	10.00	\N	\N	\N	\N	\N	fr	["fr"]	XOF	["XOF"]	["cash_on_delivery"]	1	100.00	0.00	0	1	0	\N	\N	\N	\N	Africa/Lome	\N	2026-07-28 14:37:48.942144+00	2026-07-29 18:18:53.836516+00	\N	07eae51f-0bc3-433f-9042-321af621ab3a	\N	\N	VA-20260728-8288	{"idCard":{"fileName":"idCard_VA-20260728-8288_1785249468917.pdf","url":"http://localhost:3001/uploads/stores/documents/idCard_VA-20260728-8288_1785249468917.pdf","path":"/uploads/stores/documents/idCard_VA-20260728-8288_1785249468917.pdf"},"proofOfAddress":{"fileName":"proofOfAddress_VA-20260728-8288_1785249468934.pdf","url":"http://localhost:3001/uploads/stores/documents/proofOfAddress_VA-20260728-8288_1785249468934.pdf","path":"/uploads/stores/documents/proofOfAddress_VA-20260728-8288_1785249468934.pdf"},"businessCertificate":{"fileName":"businessCertificate_VA-20260728-8288_1785249468937.pdf","url":"http://localhost:3001/uploads/stores/documents/businessCertificate_VA-20260728-8288_1785249468937.pdf","path":"/uploads/stores/documents/businessCertificate_VA-20260728-8288_1785249468937.pdf"}}
00000000-3333-3333-3333-333333333333	Élégance Togo	elegance-togo	Maison de couture spécialisée dans la mode africaine contemporaine haut de gamme. Aïsha crée des pièces sophistiquées qui allient modernité et héritage culturel africain.	Mode africaine contemporaine et sophistiquée	0b06c2cf-a793-4d1b-862c-0522f8c9950e	/uploads/stores/elegance-togo-logo.svg	/uploads/products/87312cca-12e5-47d1-ab6f-a7f59e7cc3f7.jpeg	#2F1B69	{"primary":"#2F1B69","secondary":"#8B2E8B","accent":"#FFD700","background":"#F8F5FF"}	aisha@elegancetogo.com	+228 90 34 56 78	+228 90 34 56 78	https://elegancetogo.com	{"facebook":"https://facebook.com/elegance.togo","instagram":"https://instagram.com/elegance_togo_official","pinterest":"https://pinterest.com/elegancetogo","youtube":"https://youtube.com/c/EleganceTogo"}	TG	Maritime	Lomé	Avenue de la Paix, Bè, Lomé	01BP789	6.13750000	1.21230000	TG-2022-ELE-003	TG-TAX-ELE-003	company	active	t	t	9.00	Retours sous 21 jours. Articles sur mesure non remboursables sauf défaut.	Livraison express disponible. International shipping available.	Vos données sont protégées selon notre politique de confidentialité.	Conditions générales disponibles sur notre site web.	\N	fr	["fr","en"]	FCFA	["FCFA","EUR","USD"]	["tmoney","flooz","orange_money","paypal","cash_on_delivery"]	0	0.00	0.00	0	15	234	Élégance Togo - Haute Couture Africaine Contemporaine	Maison de couture spécialisée dans la mode africaine haut de gamme. Créations sophistiquées par Aïsha Diallo.	["haute couture","mode contemporaine","élégance","Aïsha Diallo","Lomé"]	{"monday":{"open":"09:00","close":"19:00"},"tuesday":{"open":"09:00","close":"19:00"},"wednesday":{"open":"09:00","close":"19:00"},"thursday":{"open":"09:00","close":"19:00"},"friday":{"open":"09:00","close":"19:00"},"saturday":{"open":"10:00","close":"18:00"},"sunday":{"open":"14:00","close":"17:00"}}	Africa/Lome	\N	2026-07-28 11:38:09.865677+00	2026-07-29 18:18:53.843358+00	\N	\N	\N	\N	\N	\N
88d7ec08-5619-4aa7-b92b-322924eaf16f	Boutique Test Démo	boutique-test-demo-1786339024055	Boutique de démonstration pour les tests de parcours utilisateur.	\N	60993282-487c-4a3c-ad56-1ac36288194b	\N	\N	#8B2E2E	\N	vendor@test.com	+22890000001	\N	\N	\N	TG	\N	Lomé	123 Avenue de la Démo	\N	\N	\N	\N	\N	\N	active	f	f	10.00	\N	\N	\N	\N	\N	fr	["fr"]	FCFA	\N	\N	0	0.00	0.00	0	0	0	\N	\N	\N	\N	Africa/Lome	\N	2026-08-10 05:17:04.05733+00	2026-08-10 05:17:04.05733+00	\N	\N	\N	\N	\N	\N
0c922948-915e-485c-9ef1-63764dcc2cfd	Adjoa Wax Créations	adjoa-wax-cr-ations	Adjoa Wax Créations propose des vêtements sur mesure en tissu wax et bogolan, confectionnés par des couturiers locaux à Lomé. Chaque pièce est unique, alliant motifs traditionnels et coupes modernes pour homme, femme et enfant.	Vêtements sur mesure en wax authentique, fait main à Lomé	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	\N	#8B2E2E	\N	kavegesamuel@gmail.com	+228 90 12 34 56	+228 90 12 34 56	\N	\N	TG	\N	lome	Quartier Bè-Kpota, Rue des Tisserands, Lomé	\N	\N	\N	\N	\N	company	active	t	f	10.00	hhhhhhhhhhhhhhhhhhhhrrrrrrrrrrrrrrrrrrrrrr	\N	\N	\N	\N	fr	["fr"]	XOF	["XOF"]	["cash_on_delivery"]	0	0.00	0.00	0	0	0	\N	\N	\N	\N	Africa/Lome	\N	2026-08-18 13:26:19.643737+00	2026-08-18 13:40:54.043389+00	\N	aad7da1e-3331-45fd-a3ec-28566e36537f	aad7da1e-3331-45fd-a3ec-28566e36537f	\N	VA-20260818-0215	{"idCard":{"fileName":"idCard_VA-20260818-0215_1787059579631.pdf","url":"http://localhost:3001/uploads/stores/documents/idCard_VA-20260818-0215_1787059579631.pdf","path":"/uploads/stores/documents/idCard_VA-20260818-0215_1787059579631.pdf"},"proofOfAddress":{"fileName":"proofOfAddress_VA-20260818-0215_1787059579635.pdf","url":"http://localhost:3001/uploads/stores/documents/proofOfAddress_VA-20260818-0215_1787059579635.pdf","path":"/uploads/stores/documents/proofOfAddress_VA-20260818-0215_1787059579635.pdf"},"businessCertificate":{"fileName":"businessCertificate_VA-20260818-0215_1787059579638.pdf","url":"http://localhost:3001/uploads/stores/documents/businessCertificate_VA-20260818-0215_1787059579638.pdf","path":"/uploads/stores/documents/businessCertificate_VA-20260818-0215_1787059579638.pdf"}}
00000000-4444-4444-4444-444444444444	Atelier Demo	atelier-demo	Boutique de démonstration pour les tests et la formation.	Boutique de test et démonstration	d3040047-6d55-46af-8b3e-6219b2ccae2e	/uploads/stores/atelier-demo-logo.svg	/uploads/products/376070cf-578e-4def-8c02-e25fffe5b6f8.jpeg	#808080	\N	demo@afrikmode.com	+228 90 00 00 00	\N	\N	\N	TG	\N	Lomé	Adresse de test	\N	\N	\N	\N	\N	\N	active	t	f	10.00	\N	\N	\N	\N	\N	fr	["fr"]	FCFA	\N	\N	0	0.00	0.00	0	8	0	\N	\N	\N	\N	Africa/Lome	\N	2026-07-28 11:38:09.865677+00	2026-08-20 01:06:12.631022+00	\N	\N	\N	\N	\N	\N
e7137b19-4a66-47b5-9c4a-365e4b2a450a	Cuir de Bamako	cuir-de-bamako	Cuir de Bamako est une association d'artisans tanneurs et maroquiniers formant des jeunes au travail du cuir malien. Sacs, ceintures et sandales en cuir véritable teint à la main selon des techniques traditionnelles peules et	Maroquinerie en cuir malien, teinture artisanale traditionnelle	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	#8B2E2E	\N	moijuste755@gmail.com	\N	\N	\N	\N	TG	\N	lme	lome	\N	\N	\N	\N	\N	individual	active	t	f	10.00	\N	\N	\N	\N	\N	fr	["fr"]	XOF	["XOF"]	["cash_on_delivery"]	0	0.00	0.00	0	0	0	\N	\N	\N	\N	Africa/Lome	\N	2026-08-20 08:20:50.211018+00	2026-08-20 08:22:28.727294+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	\N	VA-20260820-5174	{"idCard":{"fileName":"idCard_VA-20260820-5174_1787214050202.pdf","url":"http://localhost:3001/uploads/stores/documents/idCard_VA-20260820-5174_1787214050202.pdf","path":"/uploads/stores/documents/idCard_VA-20260820-5174_1787214050202.pdf"},"proofOfAddress":{"fileName":"proofOfAddress_VA-20260820-5174_1787214050203.pdf","url":"http://localhost:3001/uploads/stores/documents/proofOfAddress_VA-20260820-5174_1787214050203.pdf","path":"/uploads/stores/documents/proofOfAddress_VA-20260820-5174_1787214050203.pdf"},"businessCertificate":{"fileName":"businessCertificate_VA-20260820-5174_1787214050205.pdf","url":"http://localhost:3001/uploads/stores/documents/businessCertificate_VA-20260820-5174_1787214050205.pdf","path":"/uploads/stores/documents/businessCertificate_VA-20260820-5174_1787214050205.pdf"}}
\.


--
-- Data for Name: system_config; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_config (id, key, value, description, created_at, updated_at) FROM stdin;
7be18949-458c-479d-a375-48e6234a8827	scheduled_task_image_optimization_last_run	{"timestamp":"2026-08-21T02:00:00.108Z","result":{"total":0,"optimized":0,"errors":0},"status":"success"}	Dernière exécution de la tâche programmée: image_optimization	2026-07-30 02:00:00.08871+00	2026-07-30 02:00:00.08871+00
2a8e51de-863e-42e4-bbce-2922a216969f	scheduled_task_temp_cleanup_last_run	{"timestamp":"2026-08-21T03:00:00.068Z","result":{"deletedCount":0},"status":"success"}	Dernière exécution de la tâche programmée: temp_cleanup	2026-07-30 03:00:00.084564+00	2026-07-30 03:00:00.084564+00
610612df-6ab9-4f77-9ab9-49281f84741b	scheduled_task_webp_generation_last_run	{"timestamp":"2026-08-23T01:00:00.160Z","result":{"generatedCount":0,"errorCount":0,"totalProcessed":0},"status":"success"}	Dernière exécution de la tâche programmée: webp_generation	2026-08-16 01:00:00.15875+00	2026-08-16 01:00:00.15875+00
\.


--
-- Data for Name: system_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_logs (id, level, category, action, message, metadata, user_id, user_role, ip_address, user_agent, endpoint, method, response_status, response_time, session_id, request_data, error_stack, environment, created_at, updated_at) FROM stdin;
d02c2015-b4fd-4ed5-9674-94d631aeabb2	critical	SYSTEM	\N	Utilisation mémoire critique: 97.13%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.13%","value":97.12873504595996}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-28 13:00:00.268451+00	2026-07-28 13:00:00.268451+00
ea31538c-73d6-41a8-8515-05ca49af13e1	info	system	\N	Nettoyage automatique des rapports expirés	{"deleted_count":0}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-29 00:00:00.057521+00	2026-07-29 00:00:00.057521+00
30c16f45-e87d-4d2d-9e72-1ad923d2904a	critical	SYSTEM	\N	Utilisation mémoire critique: 97.53%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.53%","value":97.53457880696715}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-29 15:00:00.183673+00	2026-07-29 15:00:00.183673+00
36db529d-bf35-475f-827b-84402cacbbeb	critical	SYSTEM	\N	Utilisation mémoire critique: 97.07%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.07%","value":97.07290662489288}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-29 16:00:00.203455+00	2026-07-29 16:00:00.203455+00
19f41e62-de58-43be-826b-f7909b9a8f8b	critical	SYSTEM	\N	Utilisation mémoire critique: 96.35%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.35%","value":96.35283534649827}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-29 18:00:00.499472+00	2026-07-29 18:00:00.499472+00
c349fd45-98f1-407e-9e3f-e721b29ead45	critical	SYSTEM	\N	Utilisation mémoire critique: 97.10%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.10%","value":97.0966434561044}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-29 20:00:00.447677+00	2026-07-29 20:00:00.447677+00
4c7a722c-1ee6-4f57-952c-99cfa8aef4e3	critical	SYSTEM	\N	Utilisation mémoire critique: 97.23%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.23%","value":97.22925089947279}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-29 21:00:00.185031+00	2026-07-29 21:00:00.185031+00
a2aae057-53cb-4185-90c6-970aed1d0f0b	critical	SYSTEM	\N	Utilisation mémoire critique: 98.24%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.24%","value":98.24467052513725}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-29 22:00:00.162734+00	2026-07-29 22:00:00.162734+00
d183d665-68eb-4380-bd07-0a486b37802e	info	system	\N	Nettoyage automatique des rapports expirés	{"deleted_count":0}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-30 00:00:00.640576+00	2026-07-30 00:00:00.640576+00
1cdb85f7-75c5-42a6-805e-584670cc0e7f	critical	SYSTEM	\N	Utilisation mémoire critique: 96.89%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.89%","value":96.88807721469726}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-30 01:00:00.158241+00	2026-07-30 01:00:00.158241+00
1f091623-26c2-4abf-9fcd-328e8160b6c6	critical	SYSTEM	\N	Utilisation mémoire critique: 97.31%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.31%","value":97.31393498237225}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-30 03:00:00.17366+00	2026-07-30 03:00:00.17366+00
eaaf92e2-a2a9-48ec-ac01-85d3389c375d	critical	SYSTEM	\N	Utilisation mémoire critique: 98.23%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.23%","value":98.22685697277763}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-30 04:00:00.20633+00	2026-07-30 04:00:00.20633+00
1ea6b95f-9d39-4dbc-a414-7e7f55f72f5a	critical	SYSTEM	\N	Utilisation mémoire critique: 96.85%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.85%","value":96.85474137147222}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 01:00:00.395737+00	2026-07-31 01:00:00.395737+00
33ff9ed2-fe27-408c-ba54-5233464dc6d1	critical	SYSTEM	\N	Utilisation mémoire critique: 98.03%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.03%","value":98.02952403963627}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 02:00:00.326654+00	2026-07-31 02:00:00.326654+00
89d8398e-cc45-49d7-ad1d-bab2a4731717	critical	SYSTEM	\N	Utilisation mémoire critique: 98.06%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.06%","value":98.06479270426999}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 03:00:00.447514+00	2026-07-31 03:00:00.447514+00
6690a576-9c5c-409f-b107-0632e3bae54b	critical	SYSTEM	\N	Utilisation mémoire critique: 97.33%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.33%","value":97.32658210183833}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 04:00:00.208293+00	2026-07-31 04:00:00.208293+00
f47cf98d-8567-4bec-9704-f909fe1f2a2b	critical	SYSTEM	\N	Utilisation mémoire critique: 97.96%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.96%","value":97.96043143591882}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 05:00:00.201677+00	2026-07-31 05:00:00.201677+00
b6ed397d-cba4-4482-8860-ce4af6522be8	critical	SYSTEM	\N	Utilisation mémoire critique: 93.08%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 93.08%","value":93.07714141935055}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 11:00:00.168017+00	2026-07-31 11:00:00.168017+00
6074a0de-8225-4ae7-972e-a1f966f5823a	critical	SYSTEM	\N	Utilisation mémoire critique: 95.94%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.94%","value":95.93897032719052}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 20:00:00.189818+00	2026-07-31 20:00:00.189818+00
2705e484-3cd7-45b4-b9fe-3c20aaf0fb1e	critical	SYSTEM	\N	Utilisation mémoire critique: 90.66%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 90.66%","value":90.66470900031258}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 22:00:00.135037+00	2026-07-31 22:00:00.135037+00
2e97c3ca-c6a1-44e6-9141-02fd52060871	critical	SYSTEM	\N	Utilisation mémoire critique: 91.35%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 91.35%","value":91.3503720654284}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-07-31 23:00:00.184225+00	2026-07-31 23:00:00.184225+00
b707d53d-e8be-4e2a-aade-c9315753edca	critical	SYSTEM	\N	Utilisation mémoire critique: 92.16%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 92.16%","value":92.1618777659417}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-01 00:00:00.135785+00	2026-08-01 00:00:00.135785+00
8fe077ba-1051-4ad7-a273-f74950c124ba	critical	SYSTEM	\N	Utilisation mémoire critique: 96.34%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.34%","value":96.33861785239361}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-05 17:00:00.183658+00	2026-08-05 17:00:00.183658+00
596475a1-a720-4862-b5f2-bb62b5059355	critical	SYSTEM	\N	Utilisation mémoire critique: 92.94%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 92.94%","value":92.93972014332577}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-05 19:00:00.1236+00	2026-08-05 19:00:00.1236+00
335103cd-d94f-46a1-9b8d-5017fe627d3d	critical	SYSTEM	\N	Utilisation mémoire critique: 97.67%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.67%","value":97.66865352963498}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-05 20:00:00.164684+00	2026-08-05 20:00:00.164684+00
ec5c3a5a-aab5-4655-a3ca-2edc0e8f44e0	critical	SYSTEM	\N	Utilisation mémoire critique: 96.87%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.87%","value":96.87175525479432}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-05 21:00:00.153637+00	2026-08-05 21:00:00.153637+00
43695b35-0aaa-4517-be9f-d839622eab46	critical	SYSTEM	\N	Utilisation mémoire critique: 97.13%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.13%","value":97.13475968420111}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-05 23:00:00.140793+00	2026-08-05 23:00:00.140793+00
1de4f667-3b9b-4a1a-a281-a846e4c8b3c8	info	system	\N	Nettoyage automatique des rapports expirés	{"deleted_count":0}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-06 00:00:00.288247+00	2026-08-06 00:00:00.288247+00
cde99d6c-921f-4b05-830b-b365d06a2c36	critical	SYSTEM	\N	Utilisation mémoire critique: 96.87%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.87%","value":96.86805492068052}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-06 00:00:00.374476+00	2026-08-06 00:00:00.374476+00
728b0396-113a-42ac-8175-c0f34ca5608e	critical	SYSTEM	\N	Utilisation mémoire critique: 97.14%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.14%","value":97.13733181845046}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-06 01:00:00.132304+00	2026-08-06 01:00:00.132304+00
3d8272fc-1ab8-4486-ab49-6fd287caee20	critical	SYSTEM	\N	Utilisation mémoire critique: 97.35%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.35%","value":97.35311774183539}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-06 02:00:00.273501+00	2026-08-06 02:00:00.273501+00
9e339601-2f72-405b-a299-77024fd972c1	critical	SYSTEM	\N	Utilisation mémoire critique: 98.30%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.30%","value":98.30235316964436}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-06 14:00:00.221702+00	2026-08-06 14:00:00.221702+00
c2952ac6-790b-4a28-96ac-f8dc7399f267	critical	SYSTEM	\N	Utilisation mémoire critique: 97.13%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.13%","value":97.13471272628817}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-07 04:00:00.165252+00	2026-08-07 04:00:00.165252+00
ec7f0045-7bbf-493a-9547-aa21ff2d9633	critical	SYSTEM	\N	Utilisation mémoire critique: 97.43%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.43%","value":97.43228153192996}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-10 05:00:00.14971+00	2026-08-10 05:00:00.14971+00
a8036e60-cdae-41a8-877d-61379ed34f19	critical	SYSTEM	\N	Utilisation mémoire critique: 96.85%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.85%","value":96.84821511304669}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-10 06:00:00.165574+00	2026-08-10 06:00:00.165574+00
0b2877e4-a14a-4b97-8349-665cb25134e4	critical	SYSTEM	\N	Utilisation mémoire critique: 97.42%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.42%","value":97.42417110981187}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-10 07:00:00.344444+00	2026-08-10 07:00:00.344444+00
eb13acaa-85b6-4dfc-ab41-13eb29bdd9eb	critical	SYSTEM	\N	Utilisation mémoire critique: 97.79%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.79%","value":97.78714902398957}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-11 22:00:00.195536+00	2026-08-11 22:00:00.195536+00
a1746780-0d08-4286-996c-506424fa80f1	critical	SYSTEM	\N	Utilisation mémoire critique: 97.33%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.33%","value":97.32822723065033}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-12 16:00:00.453893+00	2026-08-12 16:00:00.453893+00
13640b3e-7e1f-4a3d-a897-5af893bf28b8	info	system	\N	Nettoyage automatique des rapports expirés	{"deleted_count":0}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-16 00:00:00.219561+00	2026-08-16 00:00:00.219561+00
39136b6b-00b8-4e52-b6c5-bd754a9d3f49	critical	SYSTEM	\N	Utilisation mémoire critique: 95.92%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.92%","value":95.92098142538553}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-16 00:00:00.256476+00	2026-08-16 00:00:00.256476+00
af0246be-78a9-4400-bf95-41122c25973c	info	system	\N	Nettoyage automatique des anciens logs	{"deleted_count":0,"retention_days":30}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-16 01:00:00.175011+00	2026-08-16 01:00:00.175011+00
61310637-4617-49aa-aaed-e768b9bed157	critical	SYSTEM	\N	Utilisation mémoire critique: 96.91%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.91%","value":96.90580591746372}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-16 01:00:00.240671+00	2026-08-16 01:00:00.240671+00
2e974d97-0d68-4264-8fcb-00178a07e0a5	critical	SYSTEM	\N	Utilisation mémoire critique: 97.43%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.43%","value":97.43377474057546}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-16 02:00:00.174433+00	2026-08-16 02:00:00.174433+00
a51030b8-85b4-4ad3-ad0d-27305be27704	critical	SYSTEM	\N	Utilisation mémoire critique: 97.79%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.79%","value":97.79133388211604}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-16 03:00:00.241579+00	2026-08-16 03:00:00.241579+00
8139f68e-a6ed-47e5-a3f5-0666fa1bfc45	critical	SYSTEM	\N	Utilisation mémoire critique: 97.77%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.77%","value":97.7717041290229}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-16 04:00:00.143866+00	2026-08-16 04:00:00.143866+00
2451804f-b0f0-43d7-baab-c27be4ac4d08	critical	SYSTEM	\N	Utilisation mémoire critique: 96.50%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.50%","value":96.50464055911806}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 02:00:00.43028+00	2026-08-18 02:00:00.43028+00
e2722ebf-bfdf-451d-bd71-3c3b94baf1d3	critical	SYSTEM	\N	Utilisation mémoire critique: 96.23%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.23%","value":96.23086089845442}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 03:00:00.185931+00	2026-08-18 03:00:00.185931+00
1785b07f-dd12-47e7-9b07-fd35287a3641	critical	SYSTEM	\N	Utilisation mémoire critique: 95.10%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.10%","value":95.0985948390499}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 04:00:00.170298+00	2026-08-18 04:00:00.170298+00
006b3cd1-d6d4-4906-bb70-7f0f4826f097	critical	SYSTEM	\N	Utilisation mémoire critique: 95.02%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.02%","value":95.02263360922598}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 05:00:00.149179+00	2026-08-18 05:00:00.149179+00
28e5b90c-4385-4a07-9a0f-15a786d5c84b	critical	SYSTEM	\N	Utilisation mémoire critique: 95.60%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.60%","value":95.60484541223404}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 06:00:00.178412+00	2026-08-18 06:00:00.178412+00
ea96472c-677d-42ae-b1dc-54394de53e30	critical	SYSTEM	\N	Utilisation mémoire critique: 95.63%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.63%","value":95.62551586573734}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 08:00:00.175753+00	2026-08-18 08:00:00.175753+00
3ee03458-50da-4638-95a8-d497705b5926	critical	SYSTEM	\N	Utilisation mémoire critique: 97.42%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.42%","value":97.41929641232124}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 09:00:00.202159+00	2026-08-18 09:00:00.202159+00
0d4678f6-10ea-4bed-ab55-03ac630d1932	critical	SYSTEM	\N	Utilisation mémoire critique: 97.18%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.18%","value":97.18280832460638}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 10:00:00.137646+00	2026-08-18 10:00:00.137646+00
a9bfc605-58a8-435e-9340-eccf0df27292	critical	SYSTEM	\N	Utilisation mémoire critique: 97.15%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.15%","value":97.1502461043724}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 13:00:00.140308+00	2026-08-18 13:00:00.140308+00
d4de2631-9a85-44ba-aa22-f8731b4634b2	critical	SYSTEM	\N	Utilisation mémoire critique: 93.93%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 93.93%","value":93.92968721731737}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 14:00:00.177488+00	2026-08-18 14:00:00.177488+00
44914292-4724-47a5-8522-3fc6b6217bad	critical	SYSTEM	\N	Utilisation mémoire critique: 95.69%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.69%","value":95.69385588452398}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 15:00:00.264212+00	2026-08-18 15:00:00.264212+00
d81bfd83-a385-43c4-a73a-8ad1f25fb7a5	critical	SYSTEM	\N	Utilisation mémoire critique: 97.81%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.81%","value":97.81413943560554}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-18 22:00:00.177303+00	2026-08-18 22:00:00.177303+00
6acd82a9-5f8f-4e97-9679-f7eb992db98f	critical	SYSTEM	\N	Utilisation mémoire critique: 92.41%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 92.41%","value":92.40680836915747}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-19 13:00:00.212008+00	2026-08-19 13:00:00.212008+00
2f6e3cb8-3e0b-49d7-8a1e-e14c59ee4431	critical	SYSTEM	\N	Utilisation mémoire critique: 97.92%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.92%","value":97.9184634972794}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-19 21:00:00.208128+00	2026-08-19 21:00:00.208128+00
0e0b0205-7e1c-4bdf-8077-d5a4bd2e4027	info	system	\N	Nettoyage automatique des rapports expirés	{"deleted_count":0}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 00:00:00.093316+00	2026-08-20 00:00:00.093316+00
46418c8f-ca43-49b8-b966-f9dd9f40af50	critical	SYSTEM	\N	Utilisation mémoire critique: 92.92%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 92.92%","value":92.92077437907166}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 00:00:00.187142+00	2026-08-20 00:00:00.187142+00
ece5e107-0652-4f30-bbe4-db6fdec42e51	critical	SYSTEM	\N	Utilisation mémoire critique: 97.57%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.57%","value":97.57407980212523}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 01:00:00.168861+00	2026-08-20 01:00:00.168861+00
3ea090b8-b242-404f-adc7-885c0148b53b	critical	SYSTEM	\N	Utilisation mémoire critique: 97.18%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.18%","value":97.18057863615074}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 02:00:00.440599+00	2026-08-20 02:00:00.440599+00
1ba6bacc-268d-4440-a62d-208f0cfd2024	critical	SYSTEM	\N	Utilisation mémoire critique: 95.52%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.52%","value":95.51907184738273}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 03:00:00.194214+00	2026-08-20 03:00:00.194214+00
6406b732-eece-4197-ad22-e7167689bd25	critical	SYSTEM	\N	Utilisation mémoire critique: 95.97%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 95.97%","value":95.96868800848735}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 04:00:00.188942+00	2026-08-20 04:00:00.188942+00
0a812530-f6f8-4055-bde7-aa19b414eccf	critical	SYSTEM	\N	Utilisation mémoire critique: 97.97%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.97%","value":97.97183191203641}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 05:00:00.181697+00	2026-08-20 05:00:00.181697+00
3149e773-164c-447a-8c1b-4c58de9cb9b3	critical	SYSTEM	\N	Utilisation mémoire critique: 96.66%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.66%","value":96.66361723478481}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 06:00:00.272293+00	2026-08-20 06:00:00.272293+00
a063102a-cc70-4a3c-a5fd-c512d85d96b3	critical	SYSTEM	\N	Utilisation mémoire critique: 97.47%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.47%","value":97.47367466716503}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 08:00:00.180325+00	2026-08-20 08:00:00.180325+00
9b92a981-9cba-4e79-a33d-fe5fa33feb98	critical	SYSTEM	\N	Utilisation mémoire critique: 96.04%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.04%","value":96.03835531507158}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 09:00:00.168294+00	2026-08-20 09:00:00.168294+00
1571ef90-0f17-4084-9df5-872c00bcdb4e	critical	SYSTEM	\N	Utilisation mémoire critique: 97.38%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.38%","value":97.37836860217948}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-20 12:00:00.179267+00	2026-08-20 12:00:00.179267+00
13e92d3c-8eff-4129-a131-b3aa0b63b062	info	system	\N	Nettoyage automatique des rapports expirés	{"deleted_count":0}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 00:00:00.113429+00	2026-08-21 00:00:00.113429+00
a1a61731-4dd7-4c63-bf6c-e210ef4d2853	critical	SYSTEM	\N	Utilisation mémoire critique: 96.24%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.24%","value":96.2407932295488}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 00:00:00.196177+00	2026-08-21 00:00:00.196177+00
4466719b-f340-4649-841e-b17a506c7129	critical	SYSTEM	\N	Utilisation mémoire critique: 97.11%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.11%","value":97.10542014608947}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 01:00:00.151473+00	2026-08-21 01:00:00.151473+00
2ce08bd7-ecb0-40ab-9ce4-3f6cf9e82ae6	critical	SYSTEM	\N	Utilisation mémoire critique: 97.31%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.31%","value":97.31399023061398}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 02:00:00.205925+00	2026-08-21 02:00:00.205925+00
9072df28-a69d-4b54-9343-7cb24596efeb	critical	SYSTEM	\N	Utilisation mémoire critique: 96.91%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 96.91%","value":96.90547879414807}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 03:00:00.165792+00	2026-08-21 03:00:00.165792+00
b14732c6-8598-435f-ac0e-c86c95f36f89	critical	SYSTEM	\N	Utilisation mémoire critique: 97.61%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.61%","value":97.6135551550724}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 04:00:00.162093+00	2026-08-21 04:00:00.162093+00
52f557ba-7430-463b-ba97-884118710dea	critical	SYSTEM	\N	Utilisation mémoire critique: 97.06%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.06%","value":97.06206504220852}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 05:00:00.513072+00	2026-08-21 05:00:00.513072+00
52a86eed-9e6f-43af-afec-bcdae8d9be72	critical	SYSTEM	\N	Utilisation mémoire critique: 97.33%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.33%","value":97.33447648053051}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 06:00:00.342959+00	2026-08-21 06:00:00.342959+00
29fdb418-f91e-45ab-aff0-1f45c0a47ef5	critical	SYSTEM	\N	Utilisation mémoire critique: 97.58%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.58%","value":97.58203731112384}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 07:00:00.180923+00	2026-08-21 07:00:00.180923+00
8dc87f03-17bf-4e99-a34d-85c3ae5c179f	critical	SYSTEM	\N	Utilisation mémoire critique: 97.65%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.65%","value":97.64651748857437}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 08:00:00.17877+00	2026-08-21 08:00:00.17877+00
2b7829e1-c8c3-473e-b1cb-b17255aa4294	critical	SYSTEM	\N	Utilisation mémoire critique: 97.07%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.07%","value":97.0695206536562}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 09:00:00.250948+00	2026-08-21 09:00:00.250948+00
71c23970-e570-40d2-bf58-645a9f5131a1	critical	SYSTEM	\N	Utilisation mémoire critique: 97.36%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.36%","value":97.36233823299057}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 10:00:00.285382+00	2026-08-21 10:00:00.285382+00
421b9b05-a6a1-429b-9c81-a1f73b93cbc7	critical	SYSTEM	\N	Utilisation mémoire critique: 97.65%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.65%","value":97.6477124566932}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 11:00:00.200333+00	2026-08-21 11:00:00.200333+00
7540cba4-b291-41a6-8e7c-c9c6feb3670e	critical	SYSTEM	\N	Utilisation mémoire critique: 97.19%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.19%","value":97.19011165321392}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 12:00:00.166769+00	2026-08-21 12:00:00.166769+00
01064626-5cfd-49e1-a213-0a5bd03f7e60	critical	SYSTEM	\N	Utilisation mémoire critique: 97.50%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.50%","value":97.50489936928719}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 13:00:00.173466+00	2026-08-21 13:00:00.173466+00
e24771da-053a-459b-8bd2-fdc94eb4fbcc	critical	SYSTEM	\N	Utilisation mémoire critique: 97.79%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.79%","value":97.79307384960563}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 14:00:00.306017+00	2026-08-21 14:00:00.306017+00
4d4ca418-580b-4f04-9032-978c7bc24b16	critical	SYSTEM	\N	Utilisation mémoire critique: 97.34%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.34%","value":97.3354298545076}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 15:00:00.224664+00	2026-08-21 15:00:00.224664+00
cc3c6cac-405b-412b-9502-f289fc4227b0	critical	SYSTEM	\N	Utilisation mémoire critique: 97.61%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.61%","value":97.61414537031918}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 16:00:00.165934+00	2026-08-21 16:00:00.165934+00
aee340f8-c1de-441c-b9e1-1c6266237c3a	critical	SYSTEM	\N	Utilisation mémoire critique: 98.12%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.12%","value":98.12241714119858}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 22:00:00.278424+00	2026-08-21 22:00:00.278424+00
1de45fed-d8c8-4bab-98df-3c05c238a16c	critical	SYSTEM	\N	Utilisation mémoire critique: 97.44%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.44%","value":97.44203396819255}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-21 23:00:00.293217+00	2026-08-21 23:00:00.293217+00
c0574bf9-6662-457c-bd88-e95c83f1444e	critical	SYSTEM	\N	Utilisation mémoire critique: 98.09%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.09%","value":98.08794303083074}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 00:00:00.194962+00	2026-08-22 00:00:00.194962+00
832de040-3637-4fc8-bc95-e4da83bd2caa	critical	SYSTEM	\N	Utilisation mémoire critique: 97.54%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.54%","value":97.5373578707799}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 01:00:00.159475+00	2026-08-22 01:00:00.159475+00
1aed5917-51e8-432d-81d3-b92a23409c5c	critical	SYSTEM	\N	Utilisation mémoire critique: 97.80%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.80%","value":97.79719145059339}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 02:00:00.181415+00	2026-08-22 02:00:00.181415+00
70f1772c-becf-48f6-989e-e3cb081a563c	critical	SYSTEM	\N	Utilisation mémoire critique: 97.61%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.61%","value":97.61478604599735}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 03:00:00.325474+00	2026-08-22 03:00:00.325474+00
dd0f37eb-c9d5-46b5-b333-afa01b46e4ec	critical	SYSTEM	\N	Utilisation mémoire critique: 98.16%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.16%","value":98.16161353521672}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 04:00:00.20123+00	2026-08-22 04:00:00.20123+00
5faa1c51-6799-43f2-946b-0f644ccee4c0	critical	SYSTEM	\N	Utilisation mémoire critique: 98.40%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.40%","value":98.39902346629441}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 05:00:00.174783+00	2026-08-22 05:00:00.174783+00
023e4b68-0a0c-4493-b480-3fa7659e7472	critical	SYSTEM	\N	Utilisation mémoire critique: 97.53%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.53%","value":97.53275412744522}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 06:00:00.160731+00	2026-08-22 06:00:00.160731+00
483b8206-2104-407a-a815-3979480573cb	critical	SYSTEM	\N	Utilisation mémoire critique: 97.78%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.78%","value":97.77617658617076}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 07:00:00.244845+00	2026-08-22 07:00:00.244845+00
f596174e-6285-48f4-970f-27d3ba9abbb6	critical	SYSTEM	\N	Utilisation mémoire critique: 97.99%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.99%","value":97.99067848902412}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 08:00:00.238693+00	2026-08-22 08:00:00.238693+00
92446273-4dd6-4684-a0d3-a5c3fe833ac2	critical	SYSTEM	\N	Utilisation mémoire critique: 98.23%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.23%","value":98.23396449615753}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 09:00:00.175207+00	2026-08-22 09:00:00.175207+00
7f393fc7-5e7e-4e3b-978f-90a634622890	critical	SYSTEM	\N	Utilisation mémoire critique: 97.66%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.66%","value":97.66476027035226}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 10:00:00.176185+00	2026-08-22 10:00:00.176185+00
251176ef-beeb-433f-82c0-29347f0de7db	critical	SYSTEM	\N	Utilisation mémoire critique: 97.91%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.91%","value":97.91327452796367}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 11:00:00.179645+00	2026-08-22 11:00:00.179645+00
00a87553-3740-4953-aa7b-0373f2ff1f40	critical	SYSTEM	\N	Utilisation mémoire critique: 98.15%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.15%","value":98.15472202943447}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 12:00:00.272612+00	2026-08-22 12:00:00.272612+00
2cabcf9e-31b2-432e-9a55-5414e061d256	critical	SYSTEM	\N	Utilisation mémoire critique: 98.19%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.19%","value":98.19008506052825}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 13:00:00.202753+00	2026-08-22 13:00:00.202753+00
0e07c5ea-89d6-4e75-9a98-f4f28be8dbc0	critical	SYSTEM	\N	Utilisation mémoire critique: 97.60%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.60%","value":97.59559278705062}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 14:00:00.16332+00	2026-08-22 14:00:00.16332+00
6da98a15-5f80-4bea-b4ec-10a40b0db4ab	critical	SYSTEM	\N	Utilisation mémoire critique: 97.88%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.88%","value":97.88031485005503}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 15:00:00.171551+00	2026-08-22 15:00:00.171551+00
fa0141fd-56c1-4efe-a01d-b62104b19ca0	critical	SYSTEM	\N	Utilisation mémoire critique: 98.13%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.13%","value":98.13120471845195}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 16:00:00.224979+00	2026-08-22 16:00:00.224979+00
9fccdcfc-2088-44d2-a622-3fb3bc2d7d66	critical	SYSTEM	\N	Utilisation mémoire critique: 98.13%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.13%","value":98.12649679539966}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 22:00:00.149335+00	2026-08-22 22:00:00.149335+00
29a55dfa-7833-4e36-9886-a500142dcf0a	critical	SYSTEM	\N	Utilisation mémoire critique: 97.52%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.52%","value":97.52426180967282}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-22 23:00:00.36612+00	2026-08-22 23:00:00.36612+00
96df79a5-73b4-42c9-a236-36aeceb5f8ea	critical	SYSTEM	\N	Utilisation mémoire critique: 98.01%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.01%","value":98.0123214710511}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 00:00:00.2059+00	2026-08-23 00:00:00.2059+00
1b364f3b-2141-4570-88a0-1cd94e59fe5b	info	system	\N	Nettoyage automatique des anciens logs	{"deleted_count":0,"retention_days":30}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 01:00:00.166699+00	2026-08-23 01:00:00.166699+00
81064321-acd7-4711-bb7e-827c9e5d3b74	critical	SYSTEM	\N	Utilisation mémoire critique: 98.04%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.04%","value":98.03659614716}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 01:00:00.246648+00	2026-08-23 01:00:00.246648+00
e69f7f9d-4272-435c-a271-46b5723d5158	critical	SYSTEM	\N	Utilisation mémoire critique: 97.74%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.74%","value":97.73590038747987}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 02:00:00.178216+00	2026-08-23 02:00:00.178216+00
9b393e9d-1d1c-4388-aff4-924be529c158	critical	SYSTEM	\N	Utilisation mémoire critique: 98.28%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.28%","value":98.27669099280853}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 03:00:00.283724+00	2026-08-23 03:00:00.283724+00
19ceb0f0-7a72-4ec9-aad2-bb8c68d11385	critical	SYSTEM	\N	Utilisation mémoire critique: 97.85%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.85%","value":97.85387131047797}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 04:00:00.226877+00	2026-08-23 04:00:00.226877+00
a372f980-0425-4dc5-ac3b-5f1f17a8362f	critical	SYSTEM	\N	Utilisation mémoire critique: 97.89%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.89%","value":97.89120541922853}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 05:00:00.166402+00	2026-08-23 05:00:00.166402+00
021911b9-a8a5-4936-a1f6-db7df9789a30	critical	SYSTEM	\N	Utilisation mémoire critique: 97.90%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.90%","value":97.90156016092814}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 06:00:00.15938+00	2026-08-23 06:00:00.15938+00
a95aed63-d099-4889-9f93-fb709917ccf7	critical	SYSTEM	\N	Utilisation mémoire critique: 98.14%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.14%","value":98.13620187217029}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 07:00:00.157637+00	2026-08-23 07:00:00.157637+00
a91234b6-8a94-4401-952b-83c8d0cde006	critical	SYSTEM	\N	Utilisation mémoire critique: 98.35%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.35%","value":98.34890052212648}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 08:00:00.295703+00	2026-08-23 08:00:00.295703+00
51255d3a-7c18-4c2a-87bf-949d5331c914	critical	SYSTEM	\N	Utilisation mémoire critique: 97.84%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.84%","value":97.84095110084708}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 09:00:00.208505+00	2026-08-23 09:00:00.208505+00
2f83cf07-1ff7-45fc-b0e9-6f3cd7c0cbc9	critical	SYSTEM	\N	Utilisation mémoire critique: 97.94%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.94%","value":97.94126733195195}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 10:00:00.179836+00	2026-08-23 10:00:00.179836+00
df6cb4fa-92a9-4014-b281-de737c7bd4ec	critical	SYSTEM	\N	Utilisation mémoire critique: 98.16%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.16%","value":98.15523535626916}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 11:00:00.16745+00	2026-08-23 11:00:00.16745+00
a324b54a-105c-4602-944f-d3fe187d221d	critical	SYSTEM	\N	Utilisation mémoire critique: 98.36%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.36%","value":98.3616513162699}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 12:00:00.254578+00	2026-08-23 12:00:00.254578+00
a925b67c-7eb6-4123-94c7-2abf8ab7a07d	critical	SYSTEM	\N	Utilisation mémoire critique: 98.57%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.57%","value":98.5679389125712}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 13:00:00.232241+00	2026-08-23 13:00:00.232241+00
712b6f50-a11f-43ca-be76-c502ab5140e9	critical	SYSTEM	\N	Utilisation mémoire critique: 97.78%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.78%","value":97.77608274214994}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 14:00:00.1804+00	2026-08-23 14:00:00.1804+00
eb55ab65-bff2-429a-9915-8956572eb84a	critical	SYSTEM	\N	Utilisation mémoire critique: 97.83%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.83%","value":97.82695278349482}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-23 15:00:00.170199+00	2026-08-23 15:00:00.170199+00
45786c8c-b8f1-40fc-a961-019c9fd3348c	critical	SYSTEM	\N	Utilisation mémoire critique: 98.07%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.07%","value":98.0710157839984}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 00:00:00.324492+00	2026-08-24 00:00:00.324492+00
15c9050a-a796-4459-9f01-5883f5a72f97	info	system	\N	Nettoyage automatique des rapports expirés	{"deleted_count":0}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 00:00:00.994023+00	2026-08-24 00:00:00.994023+00
f10ede2c-de05-41b5-9f59-c0659673beec	critical	SYSTEM	\N	Utilisation mémoire critique: 97.73%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.73%","value":97.72643643698213}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 01:00:00.338513+00	2026-08-24 01:00:00.338513+00
a1e0cf8f-af7b-4055-880e-5a2cf0910d45	critical	SYSTEM	\N	Utilisation mémoire critique: 97.46%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.46%","value":97.45737894732103}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 02:00:00.219909+00	2026-08-24 02:00:00.219909+00
e0b47847-c3c3-4838-982e-1d771ebb5eb0	critical	SYSTEM	\N	Utilisation mémoire critique: 97.81%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.81%","value":97.80833480974705}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 03:00:00.164746+00	2026-08-24 03:00:00.164746+00
bcb0e76f-224a-480b-a1f0-3e1d5c0cd496	critical	SYSTEM	\N	Utilisation mémoire critique: 98.28%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.28%","value":98.28124148222852}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 04:00:00.168695+00	2026-08-24 04:00:00.168695+00
7d8cddf5-260a-4057-89f4-f12cd009c18d	critical	SYSTEM	\N	Utilisation mémoire critique: 98.48%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.48%","value":98.4782362420955}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 05:00:00.255277+00	2026-08-24 05:00:00.255277+00
c5e7639e-1bbb-4c90-9b62-a4093ef1c6fb	critical	SYSTEM	\N	Utilisation mémoire critique: 97.93%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.93%","value":97.9310262097507}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 06:00:00.185286+00	2026-08-24 06:00:00.185286+00
aa6f13f2-c79c-4793-ab3a-7a234d84e782	critical	SYSTEM	\N	Utilisation mémoire critique: 97.97%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 97.97%","value":97.97134366141518}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 07:00:00.153955+00	2026-08-24 07:00:00.153955+00
db97f2b5-d522-461e-85b7-8c4e7c18cad3	critical	SYSTEM	\N	Utilisation mémoire critique: 98.68%	{"type":"critical","category":"memory","message":"Utilisation mémoire critique: 98.68%","value":98.68151285842782}	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	development	2026-08-24 16:00:00.155231+00	2026-08-24 16:00:00.155231+00
\.


--
-- Data for Name: ticket_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ticket_messages (id, ticket_id, user_id, message, message_type, is_public, is_internal, attachments, metadata, read_by_customer, read_by_agent, read_at, email_message_id, tenant_id, created_at, updated_at, deleted_at) FROM stdin;
e59cc2ba-2e4d-4466-9c45-4fd32667dbfa	daaf86d6-852f-4cf2-810e-12f3529b8761	569070b6-5cd2-443c-9c11-51b332d76610	Bonjour, nous avons contacte le livreur : votre colis sera livre demain avant midi. Merci de votre patience !	agent_response	t	f	[]	{}	f	f	\N	\N	\N	2026-08-20 02:55:37.155699+00	2026-08-20 02:55:37.155699+00	\N
ff22cbd7-f366-4675-a879-22ce87115159	daaf86d6-852f-4cf2-810e-12f3529b8761	569070b6-5cd2-443c-9c11-51b332d76610	Livraison reprogrammee	system_note	t	f	[]	{}	f	f	\N	\N	\N	2026-08-20 02:55:37.341429+00	2026-08-20 02:55:37.341429+00	\N
b2eb613f-4f09-40c4-a7d1-053860b11ee0	daaf86d6-852f-4cf2-810e-12f3529b8761	569070b6-5cd2-443c-9c11-51b332d76610	Bonjour, nous avons contacte le livreur : votre colis sera livre demain avant midi.	agent_response	t	f	[]	{}	f	f	\N	\N	\N	2026-08-20 02:57:48.976418+00	2026-08-20 02:57:48.976418+00	\N
d8689244-7e72-4ddf-bd3b-27cc7cc7f0bf	7888a34c-607a-411c-8270-4d6387f11d9f	569070b6-5cd2-443c-9c11-51b332d76610	Test de reponse apres correctif.	agent_response	t	f	[]	{}	f	f	\N	\N	\N	2026-08-20 04:28:14.584467+00	2026-08-20 04:28:14.584467+00	\N
b29db9e1-36cd-4243-9cbe-b8582c9f67db	7888a34c-607a-411c-8270-4d6387f11d9f	bbd66507-5724-44b3-bda4-51c0ccff3b36	oui	agent_response	t	f	[]	{}	f	f	\N	\N	\N	2026-08-20 04:36:48.657662+00	2026-08-20 04:36:48.657662+00	\N
7d8370ec-715b-4c29-a5a9-0cfbaa73549f	7888a34c-607a-411c-8270-4d6387f11d9f	bbd66507-5724-44b3-bda4-51c0ccff3b36	oui	agent_response	t	f	[]	{}	f	f	\N	\N	\N	2026-08-20 04:42:12.136981+00	2026-08-20 04:42:12.136981+00	\N
\.


--
-- Data for Name: tickets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tickets (id, ticket_number, user_id, assigned_to, subject, description, priority, category, status, order_id, product_id, satisfaction_rating, satisfaction_comment, attachments, tags, first_response_at, resolved_at, closed_at, email_thread_id, chat_enabled, chat_room_id, department, escalation_level, escalated_by, escalated_at, first_response_time, resolution_time, tenant_id, created_at, updated_at, deleted_at, created_by, updated_by) FROM stdin;
daaf86d6-852f-4cf2-810e-12f3529b8761	AFM-497890-NAMJ	9ad55a48-4118-47a7-b08f-e92f8a9f1043	\N	Probleme de livraison commande	Bonjour, ma commande n est toujours pas arrivee apres une semaine. Pouvez-vous verifier aupres du livreur ?	medium	shipping_inquiry	resolved	\N	\N	\N	\N	[]	[]	2026-08-20 02:57:49.018407+00	2026-08-20 02:55:37.33989+00	\N	\N	f	ticket_1787194497904_t8zluq	customer_service	0	\N	\N	2	\N	\N	2026-08-20 02:54:57.907261+00	2026-08-20 02:57:48.990893+00	\N	9ad55a48-4118-47a7-b08f-e92f8a9f1043	569070b6-5cd2-443c-9c11-51b332d76610
7888a34c-607a-411c-8270-4d6387f11d9f	AFM-671045-NUPN	09385b79-fc00-4648-b4d4-ae44bacc917a	\N	uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu	bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn	medium	order_issue	in_progress	\N	\N	\N	\N	[]	[]	2026-08-20 04:28:14.604337+00	\N	\N	\N	f	ticket_1787199671065_zlj9hk	customer_service	0	\N	\N	7	\N	\N	2026-08-20 04:21:11.066621+00	2026-08-20 04:42:12.15604+00	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N
\.


--
-- Data for Name: user_addresses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_addresses (id, user_id, first_name, last_name, phone, email, address_line_1, address_line_2, city, postal_code, country, state, type, is_default, label, latitude, longitude, created_at, updated_at, deleted_at, location_url) FROM stdin;
c7e8cde1-ee2b-46b1-a81d-3f23c6dda1c7	09385b79-fc00-4648-b4d4-ae44bacc917a	Juste	MOI	+22892236069	\N	lapampa	adidogome lapampa	lome		TG	\N	shipping	t	\N	6.1792871	1.1650363	2026-07-28 14:18:46.595158+00	2026-07-28 14:18:46.595158+00	\N	https://www.google.com/maps?q=6.1792871,1.1650363
08f8ba74-ffc1-40d8-a5d1-1327e6463ca5	9ad55a48-4118-47a7-b08f-e92f8a9f1043	Client	Test	+22890000000	\N	123 Rue du Test	\N	Lomé	\N	Togo	\N	shipping	f	\N	\N	\N	2026-08-10 05:19:30.454882+00	2026-08-10 05:19:30.454882+00	\N	\N
019fa3be-fad7-4d07-80a1-6b5aa3c4bb02	9ad55a48-4118-47a7-b08f-e92f8a9f1043	Client	Test	+22890000000	\N	123 Rue du Test	\N	Lomé	\N	Togo	\N	shipping	t	\N	\N	\N	2026-08-10 05:21:06.696273+00	2026-08-10 05:21:06.696273+00	\N	\N
2cbd239d-6a7c-4b65-b120-6c8cae6ffe8a	aad7da1e-3331-45fd-a3ec-28566e36537f	Samuel	KAVEGE	92236069	\N	kavegesamuel@gmail.com	\N	lome	\N	TG	\N	shipping	t	\N	6.1808229	1.1679890	2026-08-18 13:15:22.035764+00	2026-08-18 13:15:22.035764+00	\N	https://www.google.com/maps?q=6.18082290745458,1.1679890438386913
f03915db-ad5f-49bf-8c42-1e0a21d68e34	d0347700-fecb-4416-8100-0f345271a171	ameie	Anonymous	98931017	\N	lome	lome	lome	\N	TG	\N	shipping	f	\N	6.1254736	1.2102189	2026-08-20 08:28:47.777633+00	2026-08-20 08:28:47.777633+00	\N	https://www.google.com/maps?q=6.125473557361299,1.21021890098743
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, password_hash, first_name, last_name, phone, birth_date, gender, avatar_url, bio, preferred_language, preferred_currency, country, city, address, postal_code, role, status, email_verified, phone_verified, tenant_id, email_verification_token, email_verification_expires, password_reset_token, password_reset_expires, two_factor_secret, two_factor_enabled, last_login, last_login_ip, loyalty_points, loyalty_tier, marketing_emails, marketing_sms, order_notifications, created_at, updated_at, deleted_at, created_by, updated_by, deleted_by) FROM stdin;
630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	manager@afrikmode.com	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Marie	Kouassi	+228 90 00 00 02	\N	\N	\N	\N	fr	FCFA	TG	Lomé	Tokoin, Lomé	\N	admin	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	0	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
d3040047-6d55-46af-8b3e-6219b2ccae2e	fatou@afrikstyle.tg	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Fatou	Bamba	+228 90 12 34 56	\N	\N	/uploads/users/fatou-avatar.jpg	Créatrice passionnée de mode africaine moderne. Spécialisée dans les robes en wax et les ensembles traditionnels revisités.	fr	FCFA	TG	Lomé	Hedzranawoé, Lomé	\N	vendor	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	150	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
66dd13eb-c920-4d15-a88d-e448b5fe0b47	koffi@bogolan.tg	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Koffi	Mensah	+228 90 23 45 67	\N	\N	/uploads/users/koffi-avatar.jpg	Artisan spécialisé dans le tissage traditionnel et la création de textiles Kente et Bogolan authentiques.	fr	FCFA	TG	Kpalimé	Centre-ville, Kpalimé	\N	vendor	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	89	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
0b06c2cf-a793-4d1b-862c-0522f8c9950e	aisha@elegancetogo.com	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Aïsha	Diallo	+228 90 34 56 78	\N	\N	/uploads/users/aisha-avatar.jpg	Styliste spécialisée dans la mode africaine contemporaine. Créations uniques mélangeant tradition et tendances actuelles.	fr	FCFA	TG	Lomé	Bè, Lomé	\N	vendor	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	267	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
e91735ce-e0dc-4d9c-8a17-f2dd46fa9031	regional@afrikmode.com	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Jean-Baptiste	Agbeko	+228 90 45 67 89	\N	\N	\N	Manager régional responsable de la supervision des boutiques et de la logistique dans la région centrale.	fr	FCFA	TG	Sokodé	Centre commercial, Sokodé	\N	admin	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	45	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
f7812243-a376-4319-923f-894880223069	client1@test.com	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Adjoua	Koné	+228 90 56 78 90	\N	\N	\N	\N	fr	FCFA	TG	Lomé	Adidogomé, Lomé	\N	customer	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	425	silver	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
607a8d69-c29a-4a5e-81ad-40cbfdb3fe8e	client2@test.com	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Kwame	Asante	+228 90 67 89 01	\N	\N	\N	\N	en	FCFA	GH	Accra	East Legon, Accra	\N	customer	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	156	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
62ba2f96-545c-4ace-8bc7-927fe7151428	client3@test.com	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Aminata	Traoré	+228 90 78 90 12	\N	\N	\N	\N	fr	FCFA	BF	Ouagadougou	Ouaga 2000, Ouagadougou	\N	customer	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	892	gold	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
86fe3292-d8c3-429b-afb2-e9fc2dcc00b2	international@test.com	$2b$12$PvB4U4z.jFyjc3IAkY9RM.85/xEb0JlOfOEkZVMC1gPM9pisdnmM6	Sarah	Johnson	+1 555 123 4567	\N	\N	\N	\N	en	USD	US	New York	123 Main St, New York, NY	\N	customer	active	t	f	\N	\N	\N	\N	\N	\N	f	\N	\N	234	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-07-28 11:38:09.797426+00	\N	\N	\N	\N
f02040c0-5c43-42be-ac9d-469805994e2e	test.flux.1786339165467@example.com	$2b$12$Snm7IK5Bg2X3upW73pCziu4VCHhCoSsTKRwoFRsmVu2QkWPp./8im	Flux	Test	\N	\N	\N	\N	\N	fr	FCFA	TG	\N	\N	\N	customer	pending	f	f	\N	84fe1812d0311ef4154c150b686342d811710b57b85f6bc814c6fb1c172b3864	2026-08-11 05:19:25.791+00	\N	\N	\N	f	\N	\N	0	bronze	t	f	t	2026-08-10 05:19:25.793292+00	2026-08-10 05:19:25.793292+00	\N	\N	\N	\N
27f90a52-50e5-4ca8-9589-cdc76fa7f933	test.flux.1786339261366@example.com	$2b$12$eqsrtSS2VNEtZs2ye1jki./UlxLG5qztXkaL4.MVfF6uVSyFDre7G	Flux	Test	\N	\N	\N	\N	\N	fr	FCFA	TG	\N	\N	\N	customer	pending	f	f	\N	e58e3892bf564616eedc4aec1a880f1cf790afb7d7cc914b19704b7f2e5ced2c	2026-08-11 05:21:01.72+00	\N	\N	\N	f	\N	\N	0	bronze	t	f	t	2026-08-10 05:21:01.724003+00	2026-08-10 05:21:01.724003+00	\N	\N	\N	\N
1e6a96bc-a5ca-44e8-98d4-3ecb8e58edb0	test.flux.1786339050253@example.com	$2b$12$l5bTj1PWWEqkA5aOdiU20O6NGyu1Hk16DyGI8uI6OWOo94wAzMmji	Flux	Test	\N	\N	\N	\N	\N	fr	FCFA	TG	\N	\N	\N	customer	pending	f	f	\N	71f4dd8127874383b2536f30eeee13ed4f230b840ded01b095f74416f10ca9d0	2026-08-11 05:17:30.639+00	\N	\N	\N	f	\N	\N	0	bronze	t	f	t	2026-08-10 05:17:30.642998+00	2026-08-10 05:17:30.642998+00	\N	\N	\N	\N
60993282-487c-4a3c-ad56-1ac36288194b	vendor@test.com	$2b$12$EsuhmM6.rAGsiYB1/WIYc.SWnIB.3ceeoOfIirq4l2wEi1iW5rN8O	Vendeur	Test	\N	\N	\N	\N	\N	fr	FCFA	\N	\N	\N	\N	vendor	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-10 05:21:07.49853+00	::ffff:127.0.0.1	0	bronze	t	f	t	2026-08-10 05:08:25.441999+00	2026-08-10 05:08:25.441999+00	\N	\N	\N	\N
bbd66507-5724-44b3-bda4-51c0ccff3b36	amekentreprise@gmail.com	$2b$12$j2G42t0hPo7JbaRqf5Nm2..UV8aVtXYOHQ2jPE972KJCF/2JHpl56	Admin	AfrikMode	+228 90 00 00 01	\N	\N	http://localhost:3001/uploads/users/avatar_bbd66507-5724-44b3-bda4-51c0ccff3b36_1787203339056.jpg	\N	fr	FCFA	TG	Lomé	Quartier Administratif, Lomé	\N	admin	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-20 08:21:48.21465+00	::1	0	bronze	t	f	t	2026-07-28 11:38:09.797426+00	2026-08-20 05:22:19.176893+00	\N	\N	bbd66507-5724-44b3-bda4-51c0ccff3b36	\N
09385b79-fc00-4648-b4d4-ae44bacc917a	moijuste755@gmail.com	$2b$12$9N2aGajOxMBCJ/VKxcU/6u4TUwL1MMepo5BfsmCkUSrInEia0rtsK	Juste	MOI	\N	\N	\N	http://localhost:3001/uploads/users/avatar_09385b79-fc00-4648-b4d4-ae44bacc917a_1785248213442.jpg	\N	fr	FCFA	TG	\N	\N	\N	vendor	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-20 08:18:34.862232+00	::1	0	bronze	t	f	t	2026-07-28 12:21:25.644962+00	2026-08-20 08:22:19.281951+00	\N	\N	09385b79-fc00-4648-b4d4-ae44bacc917a	\N
07eae51f-0bc3-433f-9042-321af621ab3a	ameliekavege8@gmail.com	$2b$12$/xMLvlp/BJG08kmOGK9WzOOSfo/0t4K3f/fQDJ1xy04obboqbg4.6	Amélie	KAVEGE	\N	\N	\N	\N	\N	fr	FCFA	TG	\N	\N	\N	vendor	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-20 02:28:14.865586+00	::1	0	bronze	t	f	t	2026-07-28 14:29:58.576846+00	2026-07-28 23:52:01.207776+00	\N	\N	\N	\N
aad7da1e-3331-45fd-a3ec-28566e36537f	kavegesamuel@gmail.com	$2b$12$rS0eeMJ/GbnWQih0kedG.u7fmfRZNQyv.lmceK1a5ImVftsfhZOPC	Samuel	KAVEGE	\N	\N	\N	http://localhost:3001/uploads/users/avatar_aad7da1e-3331-45fd-a3ec-28566e36537f_1787058863504.jpg	\N	fr	FCFA	TG	\N	\N	\N	vendor	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-20 00:59:49.013303+00	::1	0	bronze	t	f	t	2026-08-18 13:11:35.292492+00	2026-08-18 13:40:47.98139+00	\N	\N	aad7da1e-3331-45fd-a3ec-28566e36537f	\N
2398c73b-3638-4a08-83e0-874d0840dfa6	test.flux.1786338693376@example.com	$2b$12$Noah5s3hngx4BLhNMPp4QeHJhJMx1QjTRp.reH/6n9B2d8X0jMJma	undefined	undefined	\N	\N	\N	\N	\N	fr	FCFA	TG	\N	\N	\N	customer	pending	f	f	\N	6bf2d08632b3c18112e0f5b4a4dc8a2a2a77fcc9e862de16000accd659a00ebc	2026-08-11 05:11:33.737+00	\N	\N	\N	f	\N	\N	0	bronze	t	f	t	2026-08-10 05:11:33.749016+00	2026-08-20 01:06:56.156199+00	\N	\N	\N	\N
9ad55a48-4118-47a7-b08f-e92f8a9f1043	customer@test.com	$2b$12$EsuhmM6.rAGsiYB1/WIYc.SWnIB.3ceeoOfIirq4l2wEi1iW5rN8O	Client	Test	\N	\N	\N	\N	\N	fr	FCFA	\N	\N	\N	\N	customer	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-20 02:58:16.066057+00	::1	0	bronze	t	f	t	2026-08-10 05:08:25.448988+00	2026-08-10 05:08:25.448988+00	\N	\N	\N	\N
569070b6-5cd2-443c-9c11-51b332d76610	admin@test.com	$2b$12$EsuhmM6.rAGsiYB1/WIYc.SWnIB.3ceeoOfIirq4l2wEi1iW5rN8O	Admin	Test	\N	\N	\N	\N	\N	fr	FCFA	\N	\N	\N	\N	admin	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-20 02:24:49.384335+00	::1	0	bronze	t	f	t	2026-08-10 05:08:25.418069+00	2026-08-10 05:08:25.418069+00	\N	\N	\N	\N
d0347700-fecb-4416-8100-0f345271a171	anonymouscompte4@gmail.com	$2b$12$4kJdn8YbcCcEaxypHNbCgeA1yXqJz3W2CCj0X2kqnXIUr85hxvQU2	ameie	Anonymous	\N	\N	\N	\N	\N	fr	FCFA	TG	\N	\N	\N	customer	active	t	f	\N	\N	\N	\N	\N	\N	f	2026-08-20 08:26:23.778502+00	::1	0	bronze	t	f	t	2026-08-20 08:25:22.694291+00	2026-08-20 08:25:22.694291+00	\N	\N	\N	\N
\.


--
-- Data for Name: vendor_applications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_applications (id, user_id, store_name, store_description, business_type, category_ids, siret, phone, address, city, postal_code, country, status, submitted_at, approved_at, rejected_at, approved_by, rejected_by, rejection_reason, admin_notes) FROM stdin;
\.


--
-- Data for Name: vendor_balance_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_balance_transactions (id, vendor_id, transaction_type, amount, balance_after, currency, reference_type, reference_id, description, status, metadata, created_at, updated_at, processed_at) FROM stdin;
1401575d-8c60-447a-8f10-f0a2460ae26f	07eae51f-0bc3-433f-9042-321af621ab3a	order_payment	90.00	90.00	XOF	order	aa478773-365c-43b6-801e-ce1b26796c45	Paiement commande AFM-20260729-0474 (90% après commission 10%)	completed	{"confirmed_by": "09385b79-fc00-4648-b4d4-ae44bacc917a", "order_number": "AFM-20260729-0474", "total_amount": "100.00", "vendor_amount": 90, "commission_rate": 0.1, "platform_commission": 10}	2026-07-30 00:38:46.556397+00	2026-07-30 00:38:46.556397+00	\N
b8f2ef34-dc0c-4fa7-9d96-0113fb3ec382	07eae51f-0bc3-433f-9042-321af621ab3a	payout	-90.00	-90.00	XOF	payout	f45c3604-d213-49f9-8e6b-82f14846fffc	Retrait approuvé - 81 FCFA versés (frais 9 FCFA)	completed	{"approved_by": "bbd66507-5724-44b3-bda4-51c0ccff3b36", "payment_method": "mobile_money"}	2026-07-30 02:12:18.900696+00	2026-07-30 02:12:18.900696+00	\N
f0c43483-0fa5-46f5-9f25-ef8d98bf90fc	07eae51f-0bc3-433f-9042-321af621ab3a	order_payment	90.00	180.00	XOF	order	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	Paiement commande AFM-20260731-8064 (90% après commission 10%)	completed	{"confirmed_by": "09385b79-fc00-4648-b4d4-ae44bacc917a", "order_number": "AFM-20260731-8064", "total_amount": "100.00", "vendor_amount": 90, "commission_rate": 0.1, "platform_commission": 10}	2026-07-31 10:53:27.353472+00	2026-07-31 10:53:27.353472+00	\N
256c29f7-c020-47ca-a252-c4d63ffa2f9c	07eae51f-0bc3-433f-9042-321af621ab3a	pending_to_available	90.00	0.00	XOF	order	aa478773-365c-43b6-801e-ce1b26796c45	Fonds disponibles pour retrait - Commande AFM-20260729-0474	completed	{"confirmed_at": "2026-07-30T00:38:46.556Z", "order_number": "AFM-20260729-0474", "security_delay_days": 7}	2026-08-06 02:00:00.229058+00	2026-08-06 02:00:00.229058+00	\N
946a9bcb-3ded-4f7c-957c-60266c775b4f	07eae51f-0bc3-433f-9042-321af621ab3a	payout	-90.00	-90.00	XOF	payout	d39bd016-1eb6-4f5f-89a6-de45a93056af	Retrait approuvé - 81 FCFA versés (frais 9 FCFA)	completed	{"approved_by": "630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc", "payment_method": "mobile_money"}	2026-08-07 01:05:35.783117+00	2026-08-07 01:05:35.783117+00	\N
b3a0a593-62b6-4838-a5a6-e201f863dc43	07eae51f-0bc3-433f-9042-321af621ab3a	payout	-90.00	-180.00	XOF	payout	98e8faa4-29d4-45cc-9bd5-3838a9b8ff5d	Retrait approuvé - 81 FCFA versés (frais 9 FCFA)	completed	{"approved_by": "630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc", "payment_method": "mobile_money"}	2026-08-07 01:05:35.903483+00	2026-08-07 01:05:35.903483+00	\N
d6ad5393-abd0-43ad-8466-6086bfbab30e	07eae51f-0bc3-433f-9042-321af621ab3a	payout	-1500.00	-1680.00	XOF	payout	cbe18688-62cd-4eb0-b2fd-4928ef518770	Retrait approuvé - 1400 FCFA versés (frais 100 FCFA)	completed	{"approved_by": "630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc", "payment_method": "mobile_money"}	2026-08-07 01:08:09.415784+00	2026-08-07 01:08:09.415784+00	\N
7c58ef21-114d-4201-8cdd-d59bad6d157d	07eae51f-0bc3-433f-9042-321af621ab3a	payout	-400.00	-2080.00	XOF	payout	2512e86e-2565-43fc-974f-18ef180c5729	Retrait approuvé - 360 FCFA versés (frais 40 FCFA)	completed	{"approved_by": "bbd66507-5724-44b3-bda4-51c0ccff3b36", "payment_method": "mobile_money"}	2026-08-07 03:18:29.243222+00	2026-08-07 03:18:29.243222+00	\N
91bee6f9-9cae-4b2c-8fa1-cb6a652934de	07eae51f-0bc3-433f-9042-321af621ab3a	order_payment	90.00	180.00	XOF	order	de735a96-27ee-42ef-bc80-b95f28eaae00	Paiement commande AFM-20260812-2229 (90% après commission 10%)	completed	{"confirmed_by": "bc86e89c-d9fc-4995-9d92-4d613732e71a", "order_number": "AFM-20260812-2229", "total_amount": "100.00", "vendor_amount": 90, "commission_rate": 0.1, "platform_commission": 10}	2026-08-12 16:50:51.912889+00	2026-08-12 16:50:51.912889+00	\N
c1850dc6-8844-4467-b739-6a7efc042578	07eae51f-0bc3-433f-9042-321af621ab3a	pending_to_available	90.00	-1990.00	XOF	order	b4a04f4c-0d10-48d0-bdc2-0cd4257e588e	Fonds disponibles pour retrait - Commande AFM-20260731-8064	completed	{"confirmed_at": "2026-07-31T10:53:27.353Z", "order_number": "AFM-20260731-8064", "security_delay_days": 7}	2026-08-16 02:00:00.094972+00	2026-08-16 02:00:00.094972+00	\N
4c8bb891-a231-499d-a018-7b24a7879725	aad7da1e-3331-45fd-a3ec-28566e36537f	order_payment	31500.00	31500.00	XOF	order	13caf368-c501-4a45-a6ca-9b05b1a81b10	Paiement commande AFM-20260818-6461 (90% après commission 10%)	completed	{"confirmed_by": "09385b79-fc00-4648-b4d4-ae44bacc917a", "order_number": "AFM-20260818-6461", "total_amount": "35000.00", "vendor_amount": 31500, "commission_rate": 0.1, "platform_commission": 3500}	2026-08-18 14:18:47.440979+00	2026-08-18 14:18:47.440979+00	\N
d08c3f32-cd7e-441f-9019-d462d121088d	aad7da1e-3331-45fd-a3ec-28566e36537f	payout	-20000.00	-20000.00	XOF	payout	6a6c6357-d50b-45e9-9da0-ca6aed939b09	Retrait approuvé - 19600 FCFA versés (frais 400 FCFA)	completed	{"approved_by": "bbd66507-5724-44b3-bda4-51c0ccff3b36", "payment_method": "mobile_money"}	2026-08-18 14:32:34.749942+00	2026-08-18 14:32:34.749942+00	\N
936f869b-b2be-4dbb-9f1a-866d7dad53db	aad7da1e-3331-45fd-a3ec-28566e36537f	order_payment	31500.00	63000.00	XOF	order	6fe051ae-fe85-4187-abdc-7e847c65f4d8	Paiement commande AFM-20260820-6349 (90% après commission 10%)	completed	{"confirmed_by": "09385b79-fc00-4648-b4d4-ae44bacc917a", "order_number": "AFM-20260820-6349", "total_amount": "35000.00", "vendor_amount": 31500, "commission_rate": 0.1, "platform_commission": 3500}	2026-08-20 04:31:26.788113+00	2026-08-20 04:31:26.788113+00	\N
4cd55933-4611-4da9-91d1-c20c78c5c022	aad7da1e-3331-45fd-a3ec-28566e36537f	payout	-5255.00	-25255.00	XOF	payout	9bffdc19-e3d5-4d07-948e-97d8f6363af6	Retrait approuvé - 5149.9 FCFA versés (frais 105.1 FCFA)	completed	{"approved_by": "bbd66507-5724-44b3-bda4-51c0ccff3b36", "payment_method": "mobile_money"}	2026-08-20 04:33:14.656863+00	2026-08-20 04:33:14.656863+00	\N
\.


--
-- Data for Name: vendor_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_balances (id, vendor_id, available_balance, pending_balance, total_earnings, total_withdrawn, total_commission_paid, currency, payment_method, payment_details, status, freeze_reason, last_transaction_at, last_transaction_amount, created_at, updated_at) FROM stdin;
c68899b5-4b16-4949-848b-3f4882bf072e	4a02fabc-b250-4e95-85eb-019243b0eb28	-1990.00	90.00	270.00	0.00	30.00	XOF	\N	\N	active	\N	\N	\N	2026-07-30 00:38:46.556397+00	2026-07-30 00:38:46.556397+00
78f802bf-78f0-4a90-ac9c-aad1eda556a4	76affdfc-d385-481c-a894-9b9c9cd5cf32	-25255.00	63000.00	63000.00	0.00	7000.00	XOF	\N	\N	active	\N	\N	\N	2026-08-18 14:18:47.440979+00	2026-08-18 14:18:47.440979+00
\.


--
-- Data for Name: vendor_carriers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_carriers (id, user_id, name, type, phone, whatsapp, email, address, tracking_url, notes, is_active, created_at, updated_at, deleted_at) FROM stdin;
9ecd1c24-d4a3-4a78-9ba3-84d796043f8a	07eae51f-0bc3-433f-9042-321af621ab3a	kodjo	personal	\N	+22892236069	\N	\N	\N	\N	t	2026-07-29 20:27:38.702498+00	2026-07-29 20:27:38.702498+00	\N
f1e3a00b-1dcb-48e9-a31e-32024c79bec7	07eae51f-0bc3-433f-9042-321af621ab3a	afi	personal	\N	+22892610055	\N	\N	\N	\N	t	2026-07-29 20:32:43.454633+00	2026-07-29 20:32:43.454633+00	\N
a6eacb4c-3dde-481b-b4f8-577da7b87f3a	07eae51f-0bc3-433f-9042-321af621ab3a	Adjo	personal	+228 92236069	+22892236069	\N	\N	\N	\N	t	2026-07-31 10:49:04.333448+00	2026-07-31 10:49:04.333448+00	\N
ccffc07f-815e-4928-a1cb-1c02832c1f63	aad7da1e-3331-45fd-a3ec-28566e36537f	AMIVI	personal	+22892236069	+22892236069	ameliekavege8@gmail.com	lome	\N	je prend note	t	2026-08-18 14:05:02.562539+00	2026-08-18 14:15:51.294074+00	\N
\.


--
-- Data for Name: vendor_cod_debts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_cod_debts (id, vendor_id, order_id, total_collected, platform_commission, vendor_amount, status, due_date, paid_at, payment_method, payment_reference, payment_notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: vendor_commission_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_commission_payments (id, vendor_id, debt_id, order_id, amount, payment_method, payment_reference, status, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: vendor_notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_notifications (id, vendor_id, store_id, type, title, message, data, resource_type, resource_id, action_url, priority, status, sent_push, sent_email, sent_sms, read_at, archived_at, created_at, expires_at) FROM stdin;
\.


--
-- Data for Name: vendor_payment_methods; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_payment_methods (id, vendor_id, method_type, account_name, account_number, bank_name, bank_code, mobile_number, mobile_operator, paypal_email, wallet_address, wallet_type, additional_details, is_verified, verified_at, verified_by, status, is_default, created_at, updated_at) FROM stdin;
d55215ec-0bfe-4e36-a292-0efa5060ca1d	4a02fabc-b250-4e95-85eb-019243b0eb28	mobile_money	AMELIE KVG	\N	\N	\N	+22892236069	TMoney	\N	\N	\N	\N	t	\N	\N	active	t	2026-07-29 18:34:08.244948+00	2026-07-29 18:34:08.244948+00
0eb2d4ef-7bdc-4cce-8f6a-c597d180e11f	76affdfc-d385-481c-a894-9b9c9cd5cf32	mobile_money	\N	\N	\N	\N	+22892236069	tmoney	\N	\N	\N	\N	t	\N	\N	active	t	2026-08-18 14:30:30.279439+00	2026-08-18 14:30:30.279439+00
\.


--
-- Data for Name: vendor_payment_obligations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_payment_obligations (id, vendor_id, order_id, total_collected, platform_share, vendor_share, amount_to_remit, status, due_date, paid_at, overdue_since, payment_method, payment_reference, payment_proof, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: vendor_payouts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_payouts (id, vendor_id, amount, currency, fee, net_amount, payment_method, payment_details, status, reviewed_by, reviewed_at, rejection_reason, admin_notes, transaction_reference, processed_at, completed_at, request_notes, requested_at, created_at, updated_at) FROM stdin;
f45c3604-d213-49f9-8e6b-82f14846fffc	4a02fabc-b250-4e95-85eb-019243b0eb28	90.00	XOF	9.00	81.00	mobile_money	{"method_type":"mobile_money","account_name":"AMELIE KVG","account_number":null,"bank_name":null,"mobile_number":"+22892236069","mobile_operator":"TMoney","paypal_email":null}	cancelled	bbd66507-5724-44b3-bda4-51c0ccff3b36	2026-07-30 02:12:18.902+00	\N	Annulée pour re-test avec versement FedaPay réel	\N	2026-07-30 02:12:18.902+00	2026-07-30 02:12:18.902+00	\N	2026-07-30 01:26:04.696+00	2026-07-30 01:26:04.702723+00	2026-07-30 02:34:27.141+00
d39bd016-1eb6-4f5f-89a6-de45a93056af	4a02fabc-b250-4e95-85eb-019243b0eb28	90.00	XOF	9.00	81.00	mobile_money	{"method_type":"mobile_money","account_name":"AMELIE KVG","account_number":null,"bank_name":null,"mobile_number":"+22892236069","mobile_operator":"TMoney","paypal_email":null}	completed	630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	2026-08-07 01:05:35.787+00	\N	Versement manuel	\N	2026-08-07 01:05:35.787+00	2026-08-07 01:05:35.787+00	\N	2026-07-30 02:36:28.216+00	2026-07-30 02:36:28.2183+00	2026-08-07 01:05:35.787+00
98e8faa4-29d4-45cc-9bd5-3838a9b8ff5d	4a02fabc-b250-4e95-85eb-019243b0eb28	90.00	XOF	9.00	81.00	mobile_money	{"method_type":"mobile_money","account_name":"AMELIE KVG","account_number":null,"bank_name":null,"mobile_number":"+22892236069","mobile_operator":"TMoney","paypal_email":null}	completed	630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	2026-08-07 01:05:35.905+00	\N	Versement manuel	\N	2026-08-07 01:05:35.905+00	2026-08-07 01:05:35.905+00	\N	2026-07-31 10:56:33.829+00	2026-07-31 10:56:33.829561+00	2026-08-07 01:05:35.905+00
cbe18688-62cd-4eb0-b2fd-4928ef518770	4a02fabc-b250-4e95-85eb-019243b0eb28	1500.00	XOF	100.00	1400.00	mobile_money	{"method_type":"mobile_money","account_name":"AMELIE KVG","account_number":null,"bank_name":null,"mobile_number":"+22892236069","mobile_operator":"TMoney","paypal_email":null}	completed	630d6c8b-b96f-48e5-a2f9-c43a3dc45cbc	2026-08-07 01:08:09.416+00	\N	Versement manuel	\N	2026-08-07 01:08:09.416+00	2026-08-07 01:08:09.416+00	\N	2026-08-07 01:07:36.266+00	2026-08-07 01:07:36.268025+00	2026-08-07 01:08:09.416+00
2512e86e-2565-43fc-974f-18ef180c5729	4a02fabc-b250-4e95-85eb-019243b0eb28	400.00	XOF	40.00	360.00	mobile_money	{"method_type":"mobile_money","account_name":"AMELIE KVG","account_number":null,"bank_name":null,"mobile_number":"+22892236069","mobile_operator":"TMoney","paypal_email":null}	completed	bbd66507-5724-44b3-bda4-51c0ccff3b36	2026-08-07 03:18:29.245+00	\N	Versement manuel	\N	2026-08-07 03:18:29.245+00	2026-08-07 03:18:29.245+00	\N	2026-08-07 03:17:53.071+00	2026-08-07 03:17:53.077152+00	2026-08-07 03:18:29.245+00
6a6c6357-d50b-45e9-9da0-ca6aed939b09	76affdfc-d385-481c-a894-9b9c9cd5cf32	20000.00	XOF	400.00	19600.00	mobile_money	{"method_type":"mobile_money","account_name":null,"account_number":null,"bank_name":null,"mobile_number":"+22892236069","mobile_operator":"tmoney","paypal_email":null}	completed	bbd66507-5724-44b3-bda4-51c0ccff3b36	2026-08-18 14:32:34.75+00	\N	Versement manuel	\N	2026-08-18 14:32:34.75+00	2026-08-18 14:32:34.75+00	\N	2026-08-18 14:30:30.339+00	2026-08-18 14:30:30.340239+00	2026-08-18 14:32:34.75+00
9bffdc19-e3d5-4d07-948e-97d8f6363af6	76affdfc-d385-481c-a894-9b9c9cd5cf32	5255.00	XOF	105.10	5149.90	mobile_money	{"method_type":"mobile_money","account_name":null,"account_number":null,"bank_name":null,"mobile_number":"+22892236069","mobile_operator":"tmoney","paypal_email":null}	completed	bbd66507-5724-44b3-bda4-51c0ccff3b36	2026-08-20 04:33:14.657+00	\N	Versement manuel	\N	2026-08-20 04:33:14.657+00	2026-08-20 04:33:14.657+00	\N	2026-08-20 04:32:43.704+00	2026-08-20 04:32:43.706801+00	2026-08-20 04:33:14.657+00
\.


--
-- Data for Name: vendor_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_requests (id, user_id, business_name, business_description, business_type, tax_id, registration_number, email, phone, whatsapp, website, country, city, address, postal_code, documents, status, reviewed_by, reviewed_at, rejection_reason, admin_notes, info_requested_message, employee_count, estimated_monthly_sales, product_categories, has_physical_store, experience_description, preferred_plan, submitted_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: vendor_sanctions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendor_sanctions (id, vendor_id, type, severity, reason_category, reason, details, evidence, duration_days, effective_from, effective_until, status, issued_by, lifted_at, lifted_by, lift_reason, appeal_submitted, appeal_submitted_at, appeal_message, appeal_status, appeal_resolved_at, appeal_resolved_by, appeal_resolution_message, products_hidden, orders_blocked, withdrawals_blocked, vendor_notified, vendor_notified_at, email_sent, related_order_id, related_product_id, related_review_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: vendors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vendors (id, user_id, store_id, vendor_request_id, business_name, business_type, tax_id, registration_number, status, is_verified, verified_at, verified_by, subscription_plan, subscription_expires_at, commission_rate, total_sales, total_orders, total_products, total_customers, average_rating, total_reviews, current_balance, pending_balance, total_withdrawn, payout_method, payout_details, payout_frequency_days, warnings_count, suspensions_count, last_warning_at, suspended_until, suspension_reason, approved_by, approved_at, auto_approve_products, notifications_enabled, notification_preferences, created_at, updated_at, last_active_at) FROM stdin;
4a02fabc-b250-4e95-85eb-019243b0eb28	07eae51f-0bc3-433f-9042-321af621ab3a	5158f446-3597-45c1-9c8d-a5d6a79c7be3	\N	Afro Essence	individual	\N	\N	active	t	2026-07-28 23:55:50.58+00	\N	free	\N	10.00	0.00	0	0	0	0.00	0	0.00	0.00	0.00	\N	\N	7	0	0	\N	\N	\N	\N	\N	f	t	\N	2026-07-28 23:55:50.581506+00	2026-07-28 23:55:50.581506+00	\N
633e131d-98b1-4b0c-affe-e3b9ad16c0bf	60993282-487c-4a3c-ad56-1ac36288194b	88d7ec08-5619-4aa7-b92b-322924eaf16f	\N	Boutique Test Démo	individual	\N	\N	active	t	2026-08-10 05:17:36.98+00	\N	free	\N	10.00	0.00	0	0	0	0.00	0	0.00	0.00	0.00	\N	\N	7	0	0	\N	\N	\N	\N	\N	f	t	\N	2026-08-10 05:17:36.98099+00	2026-08-10 05:17:36.98099+00	\N
76affdfc-d385-481c-a894-9b9c9cd5cf32	aad7da1e-3331-45fd-a3ec-28566e36537f	0c922948-915e-485c-9ef1-63764dcc2cfd	\N	Adjoa Wax Créations	individual	\N	\N	active	t	2026-08-18 13:44:39.97+00	\N	free	\N	10.00	0.00	0	0	0	0.00	0	0.00	0.00	0.00	\N	\N	7	0	0	\N	\N	\N	\N	\N	f	t	\N	2026-08-18 13:44:39.973865+00	2026-08-18 13:44:39.973865+00	\N
\.


--
-- Data for Name: webhook_deliveries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.webhook_deliveries (id, webhook_id, event_type, payload, response_status, response_body, success, delivered_at) FROM stdin;
\.


--
-- Data for Name: webhooks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.webhooks (id, name, url, events, secret, headers, is_active, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: wishlist_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wishlist_items (id, user_id, product_id, created_at, deleted_at, updated_at) FROM stdin;
aefcac4f-d0e3-4a39-b4d0-1fee5824b670	09385b79-fc00-4648-b4d4-ae44bacc917a	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	2026-07-29 17:35:31.453815+00	\N	2026-07-29 17:35:31.453815+00
2f550e80-d86c-4412-85bc-2da6d806cc0d	9ad55a48-4118-47a7-b08f-e92f8a9f1043	c48b84f4-2f5e-4e96-9f11-44a4cbb67bea	2026-08-10 05:11:39.261778+00	\N	2026-08-10 05:11:39.261778+00
b9b799b0-2f15-47ed-b1dd-9c5364d70927	aad7da1e-3331-45fd-a3ec-28566e36537f	53e64813-f2e4-4bd8-91e5-af3ba692cf81	2026-08-18 13:19:13.596138+00	\N	2026-08-18 13:19:13.596138+00
f5c9dc26-26b6-4901-b478-9a2c3a5dacca	09385b79-fc00-4648-b4d4-ae44bacc917a	f4d2a23e-33de-4197-afcc-8883b2f93865	2026-08-20 00:53:20.413639+00	\N	2026-08-20 00:53:20.413639+00
5140aef8-50fb-4f58-b534-cf81e8632605	d0347700-fecb-4416-8100-0f345271a171	a40d18c7-56e2-491b-ac1f-e3614a4a61a3	2026-08-20 08:26:42.537956+00	\N	2026-08-20 08:26:42.537956+00
\.


--
-- Name: api_keys_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.api_keys_id_seq', 1, false);


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.knex_migrations_id_seq', 86, true);


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.knex_migrations_lock_index_seq', 1, true);


--
-- Name: product_attribute_options_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_attribute_options_id_seq', 38, true);


--
-- Name: vendor_applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.vendor_applications_id_seq', 1, false);


--
-- Name: webhook_deliveries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.webhook_deliveries_id_seq', 1, false);


--
-- Name: api_keys api_keys_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_keys
    ADD CONSTRAINT api_keys_key_unique UNIQUE (key);


--
-- Name: api_keys api_keys_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_keys
    ADD CONSTRAINT api_keys_pkey PRIMARY KEY (id);


--
-- Name: banners banners_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_pkey PRIMARY KEY (id);


--
-- Name: blog_posts blog_posts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blog_posts
    ADD CONSTRAINT blog_posts_pkey PRIMARY KEY (id);


--
-- Name: blog_posts blog_posts_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blog_posts
    ADD CONSTRAINT blog_posts_slug_unique UNIQUE (slug);


--
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: categories categories_slug_tenant_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_slug_tenant_id_unique UNIQUE (slug, tenant_id);


--
-- Name: content_flags content_flags_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.content_flags
    ADD CONSTRAINT content_flags_pkey PRIMARY KEY (id);


--
-- Name: conversation_typing conversation_typing_conversation_id_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversation_typing
    ADD CONSTRAINT conversation_typing_conversation_id_user_id_unique UNIQUE (conversation_id, user_id);


--
-- Name: conversation_typing conversation_typing_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversation_typing
    ADD CONSTRAINT conversation_typing_pkey PRIMARY KEY (id);


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_pkey PRIMARY KEY (id);


--
-- Name: coupon_usage coupon_usage_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupon_usage
    ADD CONSTRAINT coupon_usage_pkey PRIMARY KEY (id);


--
-- Name: coupon_usage coupon_usage_unique_per_order; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupon_usage
    ADD CONSTRAINT coupon_usage_unique_per_order UNIQUE (coupon_id, order_id);


--
-- Name: coupons coupons_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_code_unique UNIQUE (code);


--
-- Name: coupons coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_pkey PRIMARY KEY (id);


--
-- Name: customer_segments customer_segments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segments
    ADD CONSTRAINT customer_segments_pkey PRIMARY KEY (id);


--
-- Name: deep_link_clicks deep_link_clicks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deep_link_clicks
    ADD CONSTRAINT deep_link_clicks_pkey PRIMARY KEY (id);


--
-- Name: deep_links deep_links_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deep_links
    ADD CONSTRAINT deep_links_pkey PRIMARY KEY (id);


--
-- Name: deep_links deep_links_short_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deep_links
    ADD CONSTRAINT deep_links_short_code_unique UNIQUE (short_code);


--
-- Name: device_tokens device_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_tokens
    ADD CONSTRAINT device_tokens_pkey PRIMARY KEY (id);


--
-- Name: device_tokens device_tokens_user_device_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_tokens
    ADD CONSTRAINT device_tokens_user_device_unique UNIQUE (user_id, device_id);


--
-- Name: email_analytics email_analytics_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_analytics
    ADD CONSTRAINT email_analytics_pkey PRIMARY KEY (id);


--
-- Name: email_campaigns email_campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_campaigns
    ADD CONSTRAINT email_campaigns_pkey PRIMARY KEY (id);


--
-- Name: email_otp_codes email_otp_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_otp_codes
    ADD CONSTRAINT email_otp_codes_pkey PRIMARY KEY (id);


--
-- Name: email_templates email_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_pkey PRIMARY KEY (id);


--
-- Name: exchange_rates exchange_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exchange_rates
    ADD CONSTRAINT exchange_rates_pkey PRIMARY KEY (id);


--
-- Name: exchange_rates exchange_rates_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.exchange_rates
    ADD CONSTRAINT exchange_rates_unique UNIQUE (from_currency, to_currency, source);


--
-- Name: featured_items featured_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.featured_items
    ADD CONSTRAINT featured_items_pkey PRIMARY KEY (id);


--
-- Name: knex_migrations_lock knex_migrations_lock_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knex_migrations_lock
    ADD CONSTRAINT knex_migrations_lock_pkey PRIMARY KEY (index);


--
-- Name: knex_migrations knex_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knex_migrations
    ADD CONSTRAINT knex_migrations_pkey PRIMARY KEY (id);


--
-- Name: knowledge_base_articles knowledge_base_articles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knowledge_base_articles
    ADD CONSTRAINT knowledge_base_articles_pkey PRIMARY KEY (id);


--
-- Name: knowledge_base_articles knowledge_base_articles_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knowledge_base_articles
    ADD CONSTRAINT knowledge_base_articles_slug_unique UNIQUE (slug);


--
-- Name: loyalty_memberships loyalty_memberships_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_memberships
    ADD CONSTRAINT loyalty_memberships_pkey PRIMARY KEY (id);


--
-- Name: loyalty_memberships loyalty_memberships_user_id_program_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_memberships
    ADD CONSTRAINT loyalty_memberships_user_id_program_id_unique UNIQUE (user_id, program_id);


--
-- Name: loyalty_programs loyalty_programs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_programs
    ADD CONSTRAINT loyalty_programs_pkey PRIMARY KEY (id);


--
-- Name: loyalty_programs loyalty_programs_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_programs
    ADD CONSTRAINT loyalty_programs_slug_unique UNIQUE (slug);


--
-- Name: loyalty_rewards loyalty_rewards_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_rewards
    ADD CONSTRAINT loyalty_rewards_pkey PRIMARY KEY (id);


--
-- Name: loyalty_tiers loyalty_tiers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_tiers
    ADD CONSTRAINT loyalty_tiers_pkey PRIMARY KEY (id);


--
-- Name: marketing_campaigns marketing_campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.marketing_campaigns
    ADD CONSTRAINT marketing_campaigns_pkey PRIMARY KEY (id);


--
-- Name: media_access_logs media_access_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media_access_logs
    ADD CONSTRAINT media_access_logs_pkey PRIMARY KEY (id);


--
-- Name: media_files media_files_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media_files
    ADD CONSTRAINT media_files_pkey PRIMARY KEY (id);


--
-- Name: media_processing_jobs media_processing_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media_processing_jobs
    ADD CONSTRAINT media_processing_jobs_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: mobile_user_preferences mobile_user_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mobile_user_preferences
    ADD CONSTRAINT mobile_user_preferences_pkey PRIMARY KEY (user_id);


--
-- Name: newsletter_subscriptions newsletter_subscriptions_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.newsletter_subscriptions
    ADD CONSTRAINT newsletter_subscriptions_email_unique UNIQUE (email);


--
-- Name: newsletter_subscriptions newsletter_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.newsletter_subscriptions
    ADD CONSTRAINT newsletter_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: offline_cache_logs offline_cache_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offline_cache_logs
    ADD CONSTRAINT offline_cache_logs_pkey PRIMARY KEY (id);


--
-- Name: offline_sync_queue offline_sync_queue_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offline_sync_queue
    ADD CONSTRAINT offline_sync_queue_pkey PRIMARY KEY (id);


--
-- Name: offline_sync_queue offline_sync_queue_user_id_change_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offline_sync_queue
    ADD CONSTRAINT offline_sync_queue_user_id_change_id_unique UNIQUE (user_id, change_id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: order_reviews order_reviews_order_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_reviews
    ADD CONSTRAINT order_reviews_order_id_unique UNIQUE (order_id);


--
-- Name: order_reviews order_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_reviews
    ADD CONSTRAINT order_reviews_pkey PRIMARY KEY (id);


--
-- Name: order_status_history order_status_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_pkey PRIMARY KEY (id);


--
-- Name: orders orders_order_number_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_order_number_unique UNIQUE (order_number);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: payment_config payment_config_payment_method_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_config
    ADD CONSTRAINT payment_config_payment_method_unique UNIQUE (payment_method);


--
-- Name: payment_config payment_config_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_config
    ADD CONSTRAINT payment_config_pkey PRIMARY KEY (id);


--
-- Name: payments payments_payment_reference_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_payment_reference_unique UNIQUE (payment_reference);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: platform_revenue_transactions platform_revenue_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.platform_revenue_transactions
    ADD CONSTRAINT platform_revenue_transactions_pkey PRIMARY KEY (id);


--
-- Name: platform_settings platform_settings_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.platform_settings
    ADD CONSTRAINT platform_settings_key_unique UNIQUE (key);


--
-- Name: platform_settings platform_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.platform_settings
    ADD CONSTRAINT platform_settings_pkey PRIMARY KEY (id);


--
-- Name: product_attribute_options product_attribute_options_attribute_value_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_attribute_options
    ADD CONSTRAINT product_attribute_options_attribute_value_unique UNIQUE (attribute, value);


--
-- Name: product_attribute_options product_attribute_options_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_attribute_options
    ADD CONSTRAINT product_attribute_options_pkey PRIMARY KEY (id);


--
-- Name: product_reviews product_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_reviews
    ADD CONSTRAINT product_reviews_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_sku_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_sku_unique UNIQUE (sku);


--
-- Name: product_variants product_variants_unique_combination; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_unique_combination UNIQUE (product_id, color, size, deleted_at);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_sku_store_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_sku_store_unique UNIQUE (sku, store_id);


--
-- Name: products products_slug_store_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_slug_store_id_unique UNIQUE (slug, store_id);


--
-- Name: push_notification_logs push_notification_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.push_notification_logs
    ADD CONSTRAINT push_notification_logs_pkey PRIMARY KEY (id);


--
-- Name: referral_codes referral_codes_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_codes
    ADD CONSTRAINT referral_codes_code_unique UNIQUE (code);


--
-- Name: referral_codes referral_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_codes
    ADD CONSTRAINT referral_codes_pkey PRIMARY KEY (id);


--
-- Name: referral_rewards referral_rewards_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_rewards
    ADD CONSTRAINT referral_rewards_pkey PRIMARY KEY (id);


--
-- Name: referrals referrals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_pkey PRIMARY KEY (id);


--
-- Name: referrals referrals_unique_pair; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_unique_pair UNIQUE (referrer_id, referred_id);


--
-- Name: report_exports report_exports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.report_exports
    ADD CONSTRAINT report_exports_pkey PRIMARY KEY (id);


--
-- Name: review_helpfulness review_helpfulness_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_helpfulness
    ADD CONSTRAINT review_helpfulness_pkey PRIMARY KEY (id);


--
-- Name: review_helpfulness review_helpfulness_review_id_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_helpfulness
    ADD CONSTRAINT review_helpfulness_review_id_user_id_unique UNIQUE (review_id, user_id);


--
-- Name: review_reports review_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_pkey PRIMARY KEY (id);


--
-- Name: review_reports review_reports_review_id_reporter_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_review_id_reporter_id_unique UNIQUE (review_id, reporter_id);


--
-- Name: scheduled_reports scheduled_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.scheduled_reports
    ADD CONSTRAINT scheduled_reports_pkey PRIMARY KEY (id);


--
-- Name: security_logs security_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.security_logs
    ADD CONSTRAINT security_logs_pkey PRIMARY KEY (id);


--
-- Name: shipping_rates shipping_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipping_rates
    ADD CONSTRAINT shipping_rates_pkey PRIMARY KEY (id);


--
-- Name: shipping_zones shipping_zones_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipping_zones
    ADD CONSTRAINT shipping_zones_pkey PRIMARY KEY (id);


--
-- Name: stock_movements stock_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_pkey PRIMARY KEY (id);


--
-- Name: stores stores_application_number_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stores
    ADD CONSTRAINT stores_application_number_unique UNIQUE (application_number);


--
-- Name: stores stores_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stores
    ADD CONSTRAINT stores_pkey PRIMARY KEY (id);


--
-- Name: stores stores_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stores
    ADD CONSTRAINT stores_slug_unique UNIQUE (slug);


--
-- Name: system_config system_config_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_config
    ADD CONSTRAINT system_config_key_unique UNIQUE (key);


--
-- Name: system_config system_config_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_config
    ADD CONSTRAINT system_config_pkey PRIMARY KEY (id);


--
-- Name: system_logs system_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_logs
    ADD CONSTRAINT system_logs_pkey PRIMARY KEY (id);


--
-- Name: ticket_messages ticket_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_pkey PRIMARY KEY (id);


--
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (id);


--
-- Name: tickets tickets_ticket_number_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_ticket_number_unique UNIQUE (ticket_number);


--
-- Name: cart_items unique_user_product_cart; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT unique_user_product_cart UNIQUE (user_id, product_id);


--
-- Name: wishlist_items unique_user_product_wishlist; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT unique_user_product_wishlist UNIQUE (user_id, product_id);


--
-- Name: user_addresses user_addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_addresses
    ADD CONSTRAINT user_addresses_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: vendor_applications vendor_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_applications
    ADD CONSTRAINT vendor_applications_pkey PRIMARY KEY (id);


--
-- Name: vendor_balance_transactions vendor_balance_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_balance_transactions
    ADD CONSTRAINT vendor_balance_transactions_pkey PRIMARY KEY (id);


--
-- Name: vendor_balances vendor_balances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_balances
    ADD CONSTRAINT vendor_balances_pkey PRIMARY KEY (id);


--
-- Name: vendor_balances vendor_balances_vendor_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_balances
    ADD CONSTRAINT vendor_balances_vendor_id_unique UNIQUE (vendor_id);


--
-- Name: vendor_carriers vendor_carriers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_carriers
    ADD CONSTRAINT vendor_carriers_pkey PRIMARY KEY (id);


--
-- Name: vendor_cod_debts vendor_cod_debts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_cod_debts
    ADD CONSTRAINT vendor_cod_debts_pkey PRIMARY KEY (id);


--
-- Name: vendor_commission_payments vendor_commission_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_commission_payments
    ADD CONSTRAINT vendor_commission_payments_pkey PRIMARY KEY (id);


--
-- Name: vendor_notifications vendor_notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_notifications
    ADD CONSTRAINT vendor_notifications_pkey PRIMARY KEY (id);


--
-- Name: vendor_payment_methods vendor_payment_methods_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payment_methods
    ADD CONSTRAINT vendor_payment_methods_pkey PRIMARY KEY (id);


--
-- Name: vendor_payment_obligations vendor_payment_obligations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payment_obligations
    ADD CONSTRAINT vendor_payment_obligations_pkey PRIMARY KEY (id);


--
-- Name: vendor_payouts vendor_payouts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payouts
    ADD CONSTRAINT vendor_payouts_pkey PRIMARY KEY (id);


--
-- Name: vendor_requests vendor_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_requests
    ADD CONSTRAINT vendor_requests_pkey PRIMARY KEY (id);


--
-- Name: vendor_sanctions vendor_sanctions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_sanctions
    ADD CONSTRAINT vendor_sanctions_pkey PRIMARY KEY (id);


--
-- Name: vendors vendors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_pkey PRIMARY KEY (id);


--
-- Name: vendors vendors_store_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_store_id_unique UNIQUE (store_id);


--
-- Name: vendors vendors_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_user_id_unique UNIQUE (user_id);


--
-- Name: webhook_deliveries webhook_deliveries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_deliveries
    ADD CONSTRAINT webhook_deliveries_pkey PRIMARY KEY (id);


--
-- Name: webhooks webhooks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhooks
    ADD CONSTRAINT webhooks_pkey PRIMARY KEY (id);


--
-- Name: wishlist_items wishlist_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT wishlist_items_pkey PRIMARY KEY (id);


--
-- Name: api_keys_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX api_keys_is_active_index ON public.api_keys USING btree (is_active);


--
-- Name: api_keys_key_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX api_keys_key_index ON public.api_keys USING btree (key);


--
-- Name: api_keys_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX api_keys_user_id_index ON public.api_keys USING btree (user_id);


--
-- Name: banners_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX banners_is_active_index ON public.banners USING btree (is_active);


--
-- Name: banners_position_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX banners_position_index ON public.banners USING btree ("position");


--
-- Name: banners_start_date_end_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX banners_start_date_end_date_index ON public.banners USING btree (start_date, end_date);


--
-- Name: blog_posts_author_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX blog_posts_author_id_index ON public.blog_posts USING btree (author_id);


--
-- Name: blog_posts_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX blog_posts_category_index ON public.blog_posts USING btree (category);


--
-- Name: blog_posts_is_featured_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX blog_posts_is_featured_index ON public.blog_posts USING btree (is_featured);


--
-- Name: blog_posts_published_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX blog_posts_published_at_index ON public.blog_posts USING btree (published_at);


--
-- Name: blog_posts_slug_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX blog_posts_slug_index ON public.blog_posts USING btree (slug);


--
-- Name: blog_posts_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX blog_posts_status_index ON public.blog_posts USING btree (status);


--
-- Name: cart_items_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX cart_items_deleted_at_index ON public.cart_items USING btree (deleted_at);


--
-- Name: cart_items_product_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX cart_items_product_id_index ON public.cart_items USING btree (product_id);


--
-- Name: cart_items_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX cart_items_user_id_index ON public.cart_items USING btree (user_id);


--
-- Name: categories_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_created_at_index ON public.categories USING btree (created_at);


--
-- Name: categories_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_deleted_at_index ON public.categories USING btree (deleted_at);


--
-- Name: categories_featured_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_featured_index ON public.categories USING btree (featured);


--
-- Name: categories_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_is_active_index ON public.categories USING btree (is_active);


--
-- Name: categories_level_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_level_index ON public.categories USING btree (level);


--
-- Name: categories_parent_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_parent_id_index ON public.categories USING btree (parent_id);


--
-- Name: categories_path_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_path_index ON public.categories USING btree (path);


--
-- Name: categories_slug_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_slug_index ON public.categories USING btree (slug);


--
-- Name: categories_sort_order_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_sort_order_index ON public.categories USING btree (sort_order);


--
-- Name: categories_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_store_id_index ON public.categories USING btree (store_id);


--
-- Name: categories_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX categories_tenant_id_index ON public.categories USING btree (tenant_id);


--
-- Name: content_flags_content_type_content_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX content_flags_content_type_content_id_index ON public.content_flags USING btree (content_type, content_id);


--
-- Name: content_flags_priority_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX content_flags_priority_index ON public.content_flags USING btree (priority);


--
-- Name: content_flags_reported_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX content_flags_reported_by_index ON public.content_flags USING btree (reported_by);


--
-- Name: content_flags_reviewed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX content_flags_reviewed_at_index ON public.content_flags USING btree (reviewed_at);


--
-- Name: content_flags_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX content_flags_status_index ON public.content_flags USING btree (status);


--
-- Name: conversation_typing_conversation_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX conversation_typing_conversation_id_index ON public.conversation_typing USING btree (conversation_id);


--
-- Name: conversations_customer_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX conversations_customer_id_index ON public.conversations USING btree (customer_id);


--
-- Name: conversations_last_message_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX conversations_last_message_at_index ON public.conversations USING btree (last_message_at);


--
-- Name: conversations_product_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX conversations_product_id_index ON public.conversations USING btree (product_id);


--
-- Name: conversations_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX conversations_status_index ON public.conversations USING btree (status);


--
-- Name: conversations_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX conversations_vendor_id_index ON public.conversations USING btree (vendor_id);


--
-- Name: coupon_usage_coupon_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupon_usage_coupon_index ON public.coupon_usage USING btree (coupon_id);


--
-- Name: coupon_usage_coupon_user_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupon_usage_coupon_user_index ON public.coupon_usage USING btree (coupon_id, user_id);


--
-- Name: coupon_usage_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupon_usage_date_index ON public.coupon_usage USING btree (used_at);


--
-- Name: coupon_usage_order_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupon_usage_order_index ON public.coupon_usage USING btree (order_id);


--
-- Name: coupon_usage_tenant_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupon_usage_tenant_index ON public.coupon_usage USING btree (tenant_id);


--
-- Name: coupon_usage_user_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupon_usage_user_index ON public.coupon_usage USING btree (user_id);


--
-- Name: coupons_active_dates_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupons_active_dates_index ON public.coupons USING btree (is_active, start_date, end_date);


--
-- Name: coupons_code_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupons_code_index ON public.coupons USING btree (code);


--
-- Name: coupons_creator_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupons_creator_index ON public.coupons USING btree (created_by);


--
-- Name: coupons_tenant_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupons_tenant_index ON public.coupons USING btree (tenant_id);


--
-- Name: coupons_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX coupons_type_index ON public.coupons USING btree (type);


--
-- Name: customer_segments_created_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX customer_segments_created_by_index ON public.customer_segments USING btree (created_by);


--
-- Name: customer_segments_type_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX customer_segments_type_is_active_index ON public.customer_segments USING btree (type, is_active);


--
-- Name: deep_link_clicks_clicked_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_link_clicks_clicked_at_index ON public.deep_link_clicks USING btree (clicked_at);


--
-- Name: deep_link_clicks_conversion_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_link_clicks_conversion_index ON public.deep_link_clicks USING btree (conversion);


--
-- Name: deep_link_clicks_country_code_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_link_clicks_country_code_index ON public.deep_link_clicks USING btree (country_code);


--
-- Name: deep_link_clicks_deep_link_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_link_clicks_deep_link_id_index ON public.deep_link_clicks USING btree (deep_link_id);


--
-- Name: deep_link_clicks_platform_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_link_clicks_platform_index ON public.deep_link_clicks USING btree (platform);


--
-- Name: deep_link_clicks_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_link_clicks_user_id_index ON public.deep_link_clicks USING btree (user_id);


--
-- Name: deep_links_created_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_links_created_by_index ON public.deep_links USING btree (created_by);


--
-- Name: deep_links_expires_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_links_expires_at_index ON public.deep_links USING btree (expires_at);


--
-- Name: deep_links_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_links_is_active_index ON public.deep_links USING btree (is_active);


--
-- Name: deep_links_short_code_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_links_short_code_index ON public.deep_links USING btree (short_code);


--
-- Name: deep_links_type_target_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX deep_links_type_target_id_index ON public.deep_links USING btree (type, target_id);


--
-- Name: device_tokens_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_active_index ON public.device_tokens USING btree (is_active);


--
-- Name: device_tokens_device_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_device_index ON public.device_tokens USING btree (device_id);


--
-- Name: device_tokens_notifications_enabled_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_notifications_enabled_index ON public.device_tokens USING btree (notifications_enabled);


--
-- Name: device_tokens_platform_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_platform_index ON public.device_tokens USING btree (platform);


--
-- Name: device_tokens_tenant_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_tenant_index ON public.device_tokens USING btree (tenant_id);


--
-- Name: device_tokens_token_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_token_index ON public.device_tokens USING btree (token);


--
-- Name: device_tokens_user_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_user_index ON public.device_tokens USING btree (user_id);


--
-- Name: device_tokens_user_platform_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX device_tokens_user_platform_index ON public.device_tokens USING btree (user_id, platform);


--
-- Name: email_analytics_campaign_id_event_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_analytics_campaign_id_event_type_index ON public.email_analytics USING btree (campaign_id, event_type);


--
-- Name: email_analytics_email_event_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_analytics_email_event_type_index ON public.email_analytics USING btree (email, event_type);


--
-- Name: email_analytics_event_timestamp_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_analytics_event_timestamp_index ON public.email_analytics USING btree (event_timestamp);


--
-- Name: email_analytics_user_id_event_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_analytics_user_id_event_type_index ON public.email_analytics USING btree (user_id, event_type);


--
-- Name: email_campaigns_created_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_campaigns_created_by_index ON public.email_campaigns USING btree (created_by);


--
-- Name: email_campaigns_status_scheduled_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_campaigns_status_scheduled_at_index ON public.email_campaigns USING btree (status, scheduled_at);


--
-- Name: email_campaigns_type_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_campaigns_type_created_at_index ON public.email_campaigns USING btree (type, created_at);


--
-- Name: email_templates_category_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_templates_category_is_active_index ON public.email_templates USING btree (category, is_active);


--
-- Name: email_templates_created_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_templates_created_by_index ON public.email_templates USING btree (created_by);


--
-- Name: email_templates_is_default_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX email_templates_is_default_category_index ON public.email_templates USING btree (is_default, category);


--
-- Name: exchange_rates_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX exchange_rates_active_index ON public.exchange_rates USING btree (is_active);


--
-- Name: exchange_rates_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX exchange_rates_date_index ON public.exchange_rates USING btree (fetched_at);


--
-- Name: exchange_rates_expires_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX exchange_rates_expires_index ON public.exchange_rates USING btree (expires_at);


--
-- Name: exchange_rates_pair_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX exchange_rates_pair_index ON public.exchange_rates USING btree (from_currency, to_currency);


--
-- Name: featured_items_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX featured_items_is_active_index ON public.featured_items USING btree (is_active);


--
-- Name: featured_items_item_type_item_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX featured_items_item_type_item_id_index ON public.featured_items USING btree (item_type, item_id);


--
-- Name: featured_items_section_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX featured_items_section_index ON public.featured_items USING btree (section);


--
-- Name: featured_items_start_date_end_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX featured_items_start_date_end_date_index ON public.featured_items USING btree (start_date, end_date);


--
-- Name: idx_otp_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_otp_created ON public.email_otp_codes USING btree (created_at);


--
-- Name: idx_otp_expiry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_otp_expiry ON public.email_otp_codes USING btree (expires_at);


--
-- Name: idx_otp_user_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_otp_user_type ON public.email_otp_codes USING btree (user_id, type);


--
-- Name: idx_otp_validation; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_otp_validation ON public.email_otp_codes USING btree (code, is_used, expires_at);


--
-- Name: idx_security_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_security_created ON public.security_logs USING btree (created_at);


--
-- Name: idx_security_event_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_security_event_date ON public.security_logs USING btree (event_type, created_at);


--
-- Name: idx_security_ip; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_security_ip ON public.security_logs USING btree (ip_address);


--
-- Name: idx_security_result_risk; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_security_result_risk ON public.security_logs USING btree (result, risk_level);


--
-- Name: idx_security_user_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_security_user_date ON public.security_logs USING btree (user_id, created_at);


--
-- Name: knowledge_base_articles_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX knowledge_base_articles_category_index ON public.knowledge_base_articles USING btree (category);


--
-- Name: knowledge_base_articles_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX knowledge_base_articles_deleted_at_index ON public.knowledge_base_articles USING btree (deleted_at);


--
-- Name: knowledge_base_articles_is_published_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX knowledge_base_articles_is_published_index ON public.knowledge_base_articles USING btree (is_published);


--
-- Name: loyalty_memberships_current_tier_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_memberships_current_tier_id_index ON public.loyalty_memberships USING btree (current_tier_id);


--
-- Name: loyalty_memberships_program_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_memberships_program_id_index ON public.loyalty_memberships USING btree (program_id);


--
-- Name: loyalty_memberships_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_memberships_status_index ON public.loyalty_memberships USING btree (status);


--
-- Name: loyalty_memberships_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_memberships_user_id_index ON public.loyalty_memberships USING btree (user_id);


--
-- Name: loyalty_programs_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_programs_is_active_index ON public.loyalty_programs USING btree (is_active);


--
-- Name: loyalty_programs_slug_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_programs_slug_index ON public.loyalty_programs USING btree (slug);


--
-- Name: loyalty_rewards_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_rewards_is_active_index ON public.loyalty_rewards USING btree (is_active);


--
-- Name: loyalty_rewards_points_cost_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_rewards_points_cost_index ON public.loyalty_rewards USING btree (points_cost);


--
-- Name: loyalty_rewards_program_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_rewards_program_id_index ON public.loyalty_rewards USING btree (program_id);


--
-- Name: loyalty_rewards_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_rewards_type_index ON public.loyalty_rewards USING btree (type);


--
-- Name: loyalty_tiers_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_tiers_is_active_index ON public.loyalty_tiers USING btree (is_active);


--
-- Name: loyalty_tiers_level_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_tiers_level_index ON public.loyalty_tiers USING btree (level);


--
-- Name: loyalty_tiers_program_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX loyalty_tiers_program_id_index ON public.loyalty_tiers USING btree (program_id);


--
-- Name: media_access_logs_accessed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_access_logs_accessed_at_index ON public.media_access_logs USING btree (accessed_at);


--
-- Name: media_access_logs_media_id_accessed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_access_logs_media_id_accessed_at_index ON public.media_access_logs USING btree (media_id, accessed_at);


--
-- Name: media_access_logs_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_access_logs_user_id_index ON public.media_access_logs USING btree (user_id);


--
-- Name: media_files_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_files_category_index ON public.media_files USING btree (category);


--
-- Name: media_files_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_files_created_at_index ON public.media_files USING btree (created_at);


--
-- Name: media_files_mime_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_files_mime_type_index ON public.media_files USING btree (mime_type);


--
-- Name: media_files_uploaded_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_files_uploaded_by_index ON public.media_files USING btree (uploaded_by);


--
-- Name: media_processing_jobs_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_processing_jobs_created_at_index ON public.media_processing_jobs USING btree (created_at);


--
-- Name: media_processing_jobs_job_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_processing_jobs_job_type_index ON public.media_processing_jobs USING btree (job_type);


--
-- Name: media_processing_jobs_media_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_processing_jobs_media_id_index ON public.media_processing_jobs USING btree (media_id);


--
-- Name: media_processing_jobs_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX media_processing_jobs_status_index ON public.media_processing_jobs USING btree (status);


--
-- Name: messages_conversation_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX messages_conversation_id_index ON public.messages USING btree (conversation_id);


--
-- Name: messages_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX messages_created_at_index ON public.messages USING btree (created_at);


--
-- Name: messages_is_read_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX messages_is_read_index ON public.messages USING btree (is_read);


--
-- Name: messages_sender_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX messages_sender_id_index ON public.messages USING btree (sender_id);


--
-- Name: messages_sender_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX messages_sender_type_index ON public.messages USING btree (sender_type);


--
-- Name: newsletter_subscriptions_email_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX newsletter_subscriptions_email_status_index ON public.newsletter_subscriptions USING btree (email, status);


--
-- Name: newsletter_subscriptions_status_subscribed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX newsletter_subscriptions_status_subscribed_at_index ON public.newsletter_subscriptions USING btree (status, subscribed_at);


--
-- Name: newsletter_subscriptions_user_id_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX newsletter_subscriptions_user_id_status_index ON public.newsletter_subscriptions USING btree (user_id, status);


--
-- Name: notifications_batch_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_batch_index ON public.notifications USING btree (batch_id);


--
-- Name: notifications_campaign_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_campaign_index ON public.notifications USING btree (campaign_id);


--
-- Name: notifications_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_category_index ON public.notifications USING btree (category);


--
-- Name: notifications_created_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_created_date_index ON public.notifications USING btree (created_at);


--
-- Name: notifications_is_scheduled_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_is_scheduled_index ON public.notifications USING btree (is_scheduled);


--
-- Name: notifications_order_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_order_index ON public.notifications USING btree (related_order_id);


--
-- Name: notifications_priority_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_priority_index ON public.notifications USING btree (priority);


--
-- Name: notifications_scheduled_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_scheduled_index ON public.notifications USING btree (scheduled_at);


--
-- Name: notifications_sent_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_sent_date_index ON public.notifications USING btree (sent_at);


--
-- Name: notifications_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_status_index ON public.notifications USING btree (status);


--
-- Name: notifications_tenant_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_tenant_index ON public.notifications USING btree (tenant_id);


--
-- Name: notifications_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_type_index ON public.notifications USING btree (type);


--
-- Name: notifications_user_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_user_category_index ON public.notifications USING btree (user_id, category);


--
-- Name: notifications_user_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_user_index ON public.notifications USING btree (user_id);


--
-- Name: notifications_user_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_user_status_index ON public.notifications USING btree (user_id, status);


--
-- Name: offline_cache_logs_cache_key_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_cache_logs_cache_key_index ON public.offline_cache_logs USING btree (cache_key);


--
-- Name: offline_cache_logs_cached_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_cache_logs_cached_at_index ON public.offline_cache_logs USING btree (cached_at);


--
-- Name: offline_cache_logs_expires_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_cache_logs_expires_at_index ON public.offline_cache_logs USING btree (expires_at);


--
-- Name: offline_cache_logs_is_valid_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_cache_logs_is_valid_index ON public.offline_cache_logs USING btree (is_valid);


--
-- Name: offline_cache_logs_user_id_data_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_cache_logs_user_id_data_type_index ON public.offline_cache_logs USING btree (user_id, data_type);


--
-- Name: offline_sync_queue_change_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_sync_queue_change_type_index ON public.offline_sync_queue USING btree (change_type);


--
-- Name: offline_sync_queue_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_sync_queue_created_at_index ON public.offline_sync_queue USING btree (created_at);


--
-- Name: offline_sync_queue_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_sync_queue_status_index ON public.offline_sync_queue USING btree (status);


--
-- Name: offline_sync_queue_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX offline_sync_queue_user_id_index ON public.offline_sync_queue USING btree (user_id);


--
-- Name: order_items_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_items_created_at_index ON public.order_items USING btree (created_at);


--
-- Name: order_items_order_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_items_order_id_index ON public.order_items USING btree (order_id);


--
-- Name: order_items_product_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_items_product_id_index ON public.order_items USING btree (product_id);


--
-- Name: order_items_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_items_status_index ON public.order_items USING btree (status);


--
-- Name: order_items_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_items_store_id_index ON public.order_items USING btree (store_id);


--
-- Name: order_items_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_items_tenant_id_index ON public.order_items USING btree (tenant_id);


--
-- Name: order_reviews_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_reviews_created_at_index ON public.order_reviews USING btree (created_at);


--
-- Name: order_reviews_customer_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_reviews_customer_id_index ON public.order_reviews USING btree (customer_id);


--
-- Name: order_reviews_order_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_reviews_order_id_index ON public.order_reviews USING btree (order_id);


--
-- Name: order_reviews_rating_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_reviews_rating_index ON public.order_reviews USING btree (rating);


--
-- Name: order_reviews_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_reviews_store_id_index ON public.order_reviews USING btree (store_id);


--
-- Name: order_status_history_changed_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_status_history_changed_by_index ON public.order_status_history USING btree (changed_by);


--
-- Name: order_status_history_new_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_status_history_new_status_index ON public.order_status_history USING btree (new_status);


--
-- Name: order_status_history_order_id_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX order_status_history_order_id_created_at_index ON public.order_status_history USING btree (order_id, created_at);


--
-- Name: orders_confirmed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_confirmed_at_index ON public.orders USING btree (confirmed_at);


--
-- Name: orders_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_created_at_index ON public.orders USING btree (created_at);


--
-- Name: orders_customer_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_customer_id_index ON public.orders USING btree (customer_id);


--
-- Name: orders_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_deleted_at_index ON public.orders USING btree (deleted_at);


--
-- Name: orders_delivered_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_delivered_at_index ON public.orders USING btree (delivered_at);


--
-- Name: orders_order_number_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_order_number_index ON public.orders USING btree (order_number);


--
-- Name: orders_payment_method_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_payment_method_index ON public.orders USING btree (payment_method);


--
-- Name: orders_payment_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_payment_status_index ON public.orders USING btree (payment_status);


--
-- Name: orders_payout_processed_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_payout_processed_index ON public.orders USING btree (payout_processed);


--
-- Name: orders_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_status_index ON public.orders USING btree (status);


--
-- Name: orders_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_store_id_index ON public.orders USING btree (store_id);


--
-- Name: orders_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_tenant_id_index ON public.orders USING btree (tenant_id);


--
-- Name: orders_tracking_number_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX orders_tracking_number_index ON public.orders USING btree (tracking_number);


--
-- Name: payment_config_is_enabled_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payment_config_is_enabled_index ON public.payment_config USING btree (is_enabled);


--
-- Name: payment_config_payment_method_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payment_config_payment_method_index ON public.payment_config USING btree (payment_method);


--
-- Name: payments_completed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_completed_at_index ON public.payments USING btree (completed_at);


--
-- Name: payments_customer_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_customer_id_index ON public.payments USING btree (customer_id);


--
-- Name: payments_customer_id_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_customer_id_status_index ON public.payments USING btree (customer_id, status);


--
-- Name: payments_initiated_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_initiated_at_index ON public.payments USING btree (initiated_at);


--
-- Name: payments_order_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_order_id_index ON public.payments USING btree (order_id);


--
-- Name: payments_payment_method_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_payment_method_index ON public.payments USING btree (payment_method);


--
-- Name: payments_payment_reference_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_payment_reference_index ON public.payments USING btree (payment_reference);


--
-- Name: payments_payout_processed_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_payout_processed_index ON public.payments USING btree (payout_processed);


--
-- Name: payments_phone_number_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_phone_number_index ON public.payments USING btree (phone_number);


--
-- Name: payments_provider_transaction_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_provider_transaction_id_index ON public.payments USING btree (provider_transaction_id);


--
-- Name: payments_provider_transaction_id_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX payments_provider_transaction_id_unique ON public.payments USING btree (provider_transaction_id) WHERE (provider_transaction_id IS NOT NULL);


--
-- Name: payments_reconciled_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_reconciled_index ON public.payments USING btree (reconciled);


--
-- Name: payments_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_status_index ON public.payments USING btree (status);


--
-- Name: payments_status_payment_method_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_status_payment_method_index ON public.payments USING btree (status, payment_method);


--
-- Name: payments_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_store_id_index ON public.payments USING btree (store_id);


--
-- Name: payments_store_id_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_store_id_status_index ON public.payments USING btree (store_id, status);


--
-- Name: payments_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX payments_tenant_id_index ON public.payments USING btree (tenant_id);


--
-- Name: platform_revenue_transactions_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX platform_revenue_transactions_created_at_index ON public.platform_revenue_transactions USING btree (created_at);


--
-- Name: platform_revenue_transactions_source_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX platform_revenue_transactions_source_type_index ON public.platform_revenue_transactions USING btree (source_type);


--
-- Name: platform_revenue_transactions_transaction_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX platform_revenue_transactions_transaction_type_index ON public.platform_revenue_transactions USING btree (transaction_type);


--
-- Name: platform_revenue_transactions_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX platform_revenue_transactions_vendor_id_index ON public.platform_revenue_transactions USING btree (vendor_id);


--
-- Name: platform_settings_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX platform_settings_category_index ON public.platform_settings USING btree (category);


--
-- Name: platform_settings_group_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX platform_settings_group_index ON public.platform_settings USING btree ("group");


--
-- Name: platform_settings_key_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX platform_settings_key_index ON public.platform_settings USING btree (key);


--
-- Name: product_reviews_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_created_at_index ON public.product_reviews USING btree (created_at);


--
-- Name: product_reviews_customer_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_customer_id_index ON public.product_reviews USING btree (customer_id);


--
-- Name: product_reviews_order_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_order_id_index ON public.product_reviews USING btree (order_id);


--
-- Name: product_reviews_product_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_product_id_index ON public.product_reviews USING btree (product_id);


--
-- Name: product_reviews_rating_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_rating_index ON public.product_reviews USING btree (rating);


--
-- Name: product_reviews_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_status_index ON public.product_reviews USING btree (status);


--
-- Name: product_reviews_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_tenant_id_index ON public.product_reviews USING btree (tenant_id);


--
-- Name: product_reviews_verified_purchase_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_reviews_verified_purchase_index ON public.product_reviews USING btree (verified_purchase);


--
-- Name: product_variants_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_variants_deleted_at_index ON public.product_variants USING btree (deleted_at);


--
-- Name: product_variants_position_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_variants_position_index ON public.product_variants USING btree ("position");


--
-- Name: product_variants_product_id_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_variants_product_id_status_index ON public.product_variants USING btree (product_id, status);


--
-- Name: product_variants_sku_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_variants_sku_index ON public.product_variants USING btree (sku);


--
-- Name: product_variants_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_variants_status_index ON public.product_variants USING btree (status);


--
-- Name: product_variants_stock_quantity_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX product_variants_stock_quantity_index ON public.product_variants USING btree (stock_quantity);


--
-- Name: products_category_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_category_id_index ON public.products USING btree (category_id);


--
-- Name: products_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_created_at_index ON public.products USING btree (created_at);


--
-- Name: products_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_deleted_at_index ON public.products USING btree (deleted_at);


--
-- Name: products_fabric_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_fabric_type_index ON public.products USING btree (fabric_type);


--
-- Name: products_featured_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_featured_index ON public.products USING btree (featured);


--
-- Name: products_price_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_price_index ON public.products USING btree (price);


--
-- Name: products_search_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_search_idx ON public.products USING gin (to_tsvector('english'::regconfig, (((COALESCE(name, ''::character varying))::text || ' '::text) || COALESCE(description, ''::text))));


--
-- Name: products_sku_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_sku_index ON public.products USING btree (sku);


--
-- Name: products_slug_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_slug_index ON public.products USING btree (slug);


--
-- Name: products_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_status_index ON public.products USING btree (status);


--
-- Name: products_stock_quantity_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_stock_quantity_index ON public.products USING btree (stock_quantity);


--
-- Name: products_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_store_id_index ON public.products USING btree (store_id);


--
-- Name: products_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_tenant_id_index ON public.products USING btree (tenant_id);


--
-- Name: products_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX products_vendor_id_index ON public.products USING btree (vendor_id);


--
-- Name: push_notification_logs_notification_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX push_notification_logs_notification_type_index ON public.push_notification_logs USING btree (notification_type);


--
-- Name: push_notification_logs_sent_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX push_notification_logs_sent_at_index ON public.push_notification_logs USING btree (sent_at);


--
-- Name: push_notification_logs_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX push_notification_logs_status_index ON public.push_notification_logs USING btree (status);


--
-- Name: push_notification_logs_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX push_notification_logs_user_id_index ON public.push_notification_logs USING btree (user_id);


--
-- Name: referral_codes_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_codes_active_index ON public.referral_codes USING btree (is_active);


--
-- Name: referral_codes_code_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_codes_code_index ON public.referral_codes USING btree (code);


--
-- Name: referral_codes_expires_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_codes_expires_index ON public.referral_codes USING btree (expires_at);


--
-- Name: referral_codes_referrer_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_codes_referrer_index ON public.referral_codes USING btree (referrer_id);


--
-- Name: referral_codes_tenant_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_codes_tenant_index ON public.referral_codes USING btree (tenant_id);


--
-- Name: referral_rewards_referral_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_rewards_referral_index ON public.referral_rewards USING btree (referral_id);


--
-- Name: referral_rewards_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_rewards_status_index ON public.referral_rewards USING btree (status);


--
-- Name: referral_rewards_tenant_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_rewards_tenant_index ON public.referral_rewards USING btree (tenant_id);


--
-- Name: referral_rewards_user_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referral_rewards_user_index ON public.referral_rewards USING btree (user_id);


--
-- Name: referrals_code_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_code_index ON public.referrals USING btree (referral_code_id);


--
-- Name: referrals_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_date_index ON public.referrals USING btree (referred_at);


--
-- Name: referrals_referred_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_referred_index ON public.referrals USING btree (referred_id);


--
-- Name: referrals_referrer_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_referrer_index ON public.referrals USING btree (referrer_id);


--
-- Name: referrals_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_status_index ON public.referrals USING btree (status);


--
-- Name: referrals_tenant_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_tenant_index ON public.referrals USING btree (tenant_id);


--
-- Name: report_exports_generated_by_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX report_exports_generated_by_created_at_index ON public.report_exports USING btree (generated_by, created_at);


--
-- Name: report_exports_report_type_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX report_exports_report_type_created_at_index ON public.report_exports USING btree (report_type, created_at);


--
-- Name: report_exports_status_expires_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX report_exports_status_expires_at_index ON public.report_exports USING btree (status, expires_at);


--
-- Name: review_helpfulness_review_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX review_helpfulness_review_id_index ON public.review_helpfulness USING btree (review_id);


--
-- Name: review_helpfulness_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX review_helpfulness_user_id_index ON public.review_helpfulness USING btree (user_id);


--
-- Name: review_reports_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX review_reports_created_at_index ON public.review_reports USING btree (created_at);


--
-- Name: review_reports_reporter_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX review_reports_reporter_id_index ON public.review_reports USING btree (reporter_id);


--
-- Name: review_reports_review_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX review_reports_review_id_index ON public.review_reports USING btree (review_id);


--
-- Name: review_reports_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX review_reports_status_index ON public.review_reports USING btree (status);


--
-- Name: review_reports_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX review_reports_tenant_id_index ON public.review_reports USING btree (tenant_id);


--
-- Name: scheduled_reports_created_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX scheduled_reports_created_by_index ON public.scheduled_reports USING btree (created_by);


--
-- Name: scheduled_reports_frequency_next_generation_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX scheduled_reports_frequency_next_generation_at_index ON public.scheduled_reports USING btree (frequency, next_generation_at);


--
-- Name: scheduled_reports_type_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX scheduled_reports_type_is_active_index ON public.scheduled_reports USING btree (type, is_active);


--
-- Name: shipping_rates_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shipping_rates_is_active_index ON public.shipping_rates USING btree (is_active);


--
-- Name: shipping_rates_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shipping_rates_store_id_index ON public.shipping_rates USING btree (store_id);


--
-- Name: shipping_rates_zone_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shipping_rates_zone_id_index ON public.shipping_rates USING btree (zone_id);


--
-- Name: shipping_zones_country_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shipping_zones_country_index ON public.shipping_zones USING btree (country);


--
-- Name: shipping_zones_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shipping_zones_is_active_index ON public.shipping_zones USING btree (is_active);


--
-- Name: shipping_zones_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shipping_zones_vendor_id_index ON public.shipping_zones USING btree (vendor_id);


--
-- Name: shipping_zones_zone_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shipping_zones_zone_type_index ON public.shipping_zones USING btree (zone_type);


--
-- Name: stock_movements_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stock_movements_created_at_index ON public.stock_movements USING btree (created_at);


--
-- Name: stock_movements_movement_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stock_movements_movement_type_index ON public.stock_movements USING btree (movement_type);


--
-- Name: stock_movements_product_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stock_movements_product_id_index ON public.stock_movements USING btree (product_id);


--
-- Name: stock_movements_reference_type_reference_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stock_movements_reference_type_reference_id_index ON public.stock_movements USING btree (reference_type, reference_id);


--
-- Name: stock_movements_variant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stock_movements_variant_id_index ON public.stock_movements USING btree (variant_id);


--
-- Name: stores_application_number_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_application_number_index ON public.stores USING btree (application_number);


--
-- Name: stores_country_city_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_country_city_index ON public.stores USING btree (country, city);


--
-- Name: stores_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_created_at_index ON public.stores USING btree (created_at);


--
-- Name: stores_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_deleted_at_index ON public.stores USING btree (deleted_at);


--
-- Name: stores_featured_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_featured_index ON public.stores USING btree (featured);


--
-- Name: stores_is_verified_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_is_verified_index ON public.stores USING btree (is_verified);


--
-- Name: stores_owner_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_owner_id_index ON public.stores USING btree (owner_id);


--
-- Name: stores_slug_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_slug_index ON public.stores USING btree (slug);


--
-- Name: stores_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_status_index ON public.stores USING btree (status);


--
-- Name: stores_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stores_tenant_id_index ON public.stores USING btree (tenant_id);


--
-- Name: system_config_key_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX system_config_key_index ON public.system_config USING btree (key);


--
-- Name: system_logs_category_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX system_logs_category_created_at_index ON public.system_logs USING btree (category, created_at);


--
-- Name: system_logs_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX system_logs_created_at_index ON public.system_logs USING btree (created_at);


--
-- Name: system_logs_endpoint_method_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX system_logs_endpoint_method_index ON public.system_logs USING btree (endpoint, method);


--
-- Name: system_logs_ip_address_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX system_logs_ip_address_created_at_index ON public.system_logs USING btree (ip_address, created_at);


--
-- Name: system_logs_level_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX system_logs_level_created_at_index ON public.system_logs USING btree (level, created_at);


--
-- Name: system_logs_user_id_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX system_logs_user_id_created_at_index ON public.system_logs USING btree (user_id, created_at);


--
-- Name: ticket_messages_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ticket_messages_created_at_index ON public.ticket_messages USING btree (created_at);


--
-- Name: ticket_messages_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ticket_messages_deleted_at_index ON public.ticket_messages USING btree (deleted_at);


--
-- Name: ticket_messages_message_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ticket_messages_message_type_index ON public.ticket_messages USING btree (message_type);


--
-- Name: ticket_messages_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ticket_messages_tenant_id_index ON public.ticket_messages USING btree (tenant_id);


--
-- Name: ticket_messages_ticket_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ticket_messages_ticket_id_index ON public.ticket_messages USING btree (ticket_id);


--
-- Name: ticket_messages_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ticket_messages_user_id_index ON public.ticket_messages USING btree (user_id);


--
-- Name: tickets_assigned_to_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_assigned_to_index ON public.tickets USING btree (assigned_to);


--
-- Name: tickets_category_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_category_index ON public.tickets USING btree (category);


--
-- Name: tickets_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_created_at_index ON public.tickets USING btree (created_at);


--
-- Name: tickets_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_deleted_at_index ON public.tickets USING btree (deleted_at);


--
-- Name: tickets_department_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_department_index ON public.tickets USING btree (department);


--
-- Name: tickets_priority_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_priority_index ON public.tickets USING btree (priority);


--
-- Name: tickets_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_status_index ON public.tickets USING btree (status);


--
-- Name: tickets_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_tenant_id_index ON public.tickets USING btree (tenant_id);


--
-- Name: tickets_ticket_number_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_ticket_number_index ON public.tickets USING btree (ticket_number);


--
-- Name: tickets_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tickets_user_id_index ON public.tickets USING btree (user_id);


--
-- Name: user_addresses_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX user_addresses_deleted_at_index ON public.user_addresses USING btree (deleted_at);


--
-- Name: user_addresses_user_id_is_default_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX user_addresses_user_id_is_default_index ON public.user_addresses USING btree (user_id, is_default);


--
-- Name: user_addresses_user_id_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX user_addresses_user_id_type_index ON public.user_addresses USING btree (user_id, type);


--
-- Name: users_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_created_at_index ON public.users USING btree (created_at);


--
-- Name: users_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_deleted_at_index ON public.users USING btree (deleted_at);


--
-- Name: users_email_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_email_index ON public.users USING btree (email);


--
-- Name: users_role_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_role_index ON public.users USING btree (role);


--
-- Name: users_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_status_index ON public.users USING btree (status);


--
-- Name: users_tenant_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_tenant_id_index ON public.users USING btree (tenant_id);


--
-- Name: vendor_applications_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_applications_status_index ON public.vendor_applications USING btree (status);


--
-- Name: vendor_applications_submitted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_applications_submitted_at_index ON public.vendor_applications USING btree (submitted_at);


--
-- Name: vendor_applications_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_applications_user_id_index ON public.vendor_applications USING btree (user_id);


--
-- Name: vendor_balance_transactions_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balance_transactions_created_at_index ON public.vendor_balance_transactions USING btree (created_at);


--
-- Name: vendor_balance_transactions_reference_type_reference_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balance_transactions_reference_type_reference_id_index ON public.vendor_balance_transactions USING btree (reference_type, reference_id);


--
-- Name: vendor_balance_transactions_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balance_transactions_status_index ON public.vendor_balance_transactions USING btree (status);


--
-- Name: vendor_balance_transactions_transaction_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balance_transactions_transaction_type_index ON public.vendor_balance_transactions USING btree (transaction_type);


--
-- Name: vendor_balance_transactions_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balance_transactions_vendor_id_index ON public.vendor_balance_transactions USING btree (vendor_id);


--
-- Name: vendor_balance_transactions_vendor_id_transaction_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balance_transactions_vendor_id_transaction_type_index ON public.vendor_balance_transactions USING btree (vendor_id, transaction_type);


--
-- Name: vendor_balances_currency_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balances_currency_index ON public.vendor_balances USING btree (currency);


--
-- Name: vendor_balances_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balances_status_index ON public.vendor_balances USING btree (status);


--
-- Name: vendor_balances_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_balances_vendor_id_index ON public.vendor_balances USING btree (vendor_id);


--
-- Name: vendor_carriers_user_id_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_carriers_user_id_is_active_index ON public.vendor_carriers USING btree (user_id, is_active);


--
-- Name: vendor_cod_debts_due_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_cod_debts_due_date_index ON public.vendor_cod_debts USING btree (due_date);


--
-- Name: vendor_cod_debts_order_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_cod_debts_order_id_index ON public.vendor_cod_debts USING btree (order_id);


--
-- Name: vendor_cod_debts_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_cod_debts_status_index ON public.vendor_cod_debts USING btree (status);


--
-- Name: vendor_cod_debts_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_cod_debts_vendor_id_index ON public.vendor_cod_debts USING btree (vendor_id);


--
-- Name: vendor_commission_payments_debt_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_commission_payments_debt_id_index ON public.vendor_commission_payments USING btree (debt_id);


--
-- Name: vendor_commission_payments_order_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_commission_payments_order_id_index ON public.vendor_commission_payments USING btree (order_id);


--
-- Name: vendor_commission_payments_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_commission_payments_vendor_id_index ON public.vendor_commission_payments USING btree (vendor_id);


--
-- Name: vendor_notifications_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_notifications_created_at_index ON public.vendor_notifications USING btree (created_at);


--
-- Name: vendor_notifications_expires_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_notifications_expires_at_index ON public.vendor_notifications USING btree (expires_at);


--
-- Name: vendor_notifications_resource_type_resource_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_notifications_resource_type_resource_id_index ON public.vendor_notifications USING btree (resource_type, resource_id);


--
-- Name: vendor_notifications_status_priority_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_notifications_status_priority_index ON public.vendor_notifications USING btree (status, priority);


--
-- Name: vendor_notifications_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_notifications_store_id_index ON public.vendor_notifications USING btree (store_id);


--
-- Name: vendor_notifications_vendor_id_status_created_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_notifications_vendor_id_status_created_at_index ON public.vendor_notifications USING btree (vendor_id, status, created_at);


--
-- Name: vendor_notifications_vendor_id_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_notifications_vendor_id_type_index ON public.vendor_notifications USING btree (vendor_id, type);


--
-- Name: vendor_payment_methods_is_default_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_methods_is_default_index ON public.vendor_payment_methods USING btree (is_default);


--
-- Name: vendor_payment_methods_method_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_methods_method_type_index ON public.vendor_payment_methods USING btree (method_type);


--
-- Name: vendor_payment_methods_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_methods_status_index ON public.vendor_payment_methods USING btree (status);


--
-- Name: vendor_payment_methods_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_methods_vendor_id_index ON public.vendor_payment_methods USING btree (vendor_id);


--
-- Name: vendor_payment_obligations_due_date_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_obligations_due_date_index ON public.vendor_payment_obligations USING btree (due_date);


--
-- Name: vendor_payment_obligations_order_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_obligations_order_id_index ON public.vendor_payment_obligations USING btree (order_id);


--
-- Name: vendor_payment_obligations_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_obligations_status_index ON public.vendor_payment_obligations USING btree (status);


--
-- Name: vendor_payment_obligations_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payment_obligations_vendor_id_index ON public.vendor_payment_obligations USING btree (vendor_id);


--
-- Name: vendor_payouts_payment_method_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payouts_payment_method_index ON public.vendor_payouts USING btree (payment_method);


--
-- Name: vendor_payouts_requested_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payouts_requested_at_index ON public.vendor_payouts USING btree (requested_at);


--
-- Name: vendor_payouts_reviewed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payouts_reviewed_at_index ON public.vendor_payouts USING btree (reviewed_at);


--
-- Name: vendor_payouts_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payouts_status_index ON public.vendor_payouts USING btree (status);


--
-- Name: vendor_payouts_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_payouts_vendor_id_index ON public.vendor_payouts USING btree (vendor_id);


--
-- Name: vendor_requests_business_name_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_requests_business_name_index ON public.vendor_requests USING btree (business_name);


--
-- Name: vendor_requests_reviewed_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_requests_reviewed_at_index ON public.vendor_requests USING btree (reviewed_at);


--
-- Name: vendor_requests_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_requests_status_index ON public.vendor_requests USING btree (status);


--
-- Name: vendor_requests_submitted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_requests_submitted_at_index ON public.vendor_requests USING btree (submitted_at);


--
-- Name: vendor_requests_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_requests_user_id_index ON public.vendor_requests USING btree (user_id);


--
-- Name: vendor_sanctions_appeal_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_appeal_status_index ON public.vendor_sanctions USING btree (appeal_status);


--
-- Name: vendor_sanctions_effective_from_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_effective_from_index ON public.vendor_sanctions USING btree (effective_from);


--
-- Name: vendor_sanctions_effective_until_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_effective_until_index ON public.vendor_sanctions USING btree (effective_until);


--
-- Name: vendor_sanctions_issued_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_issued_by_index ON public.vendor_sanctions USING btree (issued_by);


--
-- Name: vendor_sanctions_severity_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_severity_index ON public.vendor_sanctions USING btree (severity);


--
-- Name: vendor_sanctions_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_status_index ON public.vendor_sanctions USING btree (status);


--
-- Name: vendor_sanctions_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_type_index ON public.vendor_sanctions USING btree (type);


--
-- Name: vendor_sanctions_vendor_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendor_sanctions_vendor_id_index ON public.vendor_sanctions USING btree (vendor_id);


--
-- Name: vendors_approved_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendors_approved_at_index ON public.vendors USING btree (approved_at);


--
-- Name: vendors_is_verified_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendors_is_verified_index ON public.vendors USING btree (is_verified);


--
-- Name: vendors_status_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendors_status_index ON public.vendors USING btree (status);


--
-- Name: vendors_store_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendors_store_id_index ON public.vendors USING btree (store_id);


--
-- Name: vendors_subscription_plan_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendors_subscription_plan_index ON public.vendors USING btree (subscription_plan);


--
-- Name: vendors_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX vendors_user_id_index ON public.vendors USING btree (user_id);


--
-- Name: webhook_deliveries_delivered_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX webhook_deliveries_delivered_at_index ON public.webhook_deliveries USING btree (delivered_at);


--
-- Name: webhook_deliveries_event_type_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX webhook_deliveries_event_type_index ON public.webhook_deliveries USING btree (event_type);


--
-- Name: webhook_deliveries_success_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX webhook_deliveries_success_index ON public.webhook_deliveries USING btree (success);


--
-- Name: webhook_deliveries_webhook_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX webhook_deliveries_webhook_id_index ON public.webhook_deliveries USING btree (webhook_id);


--
-- Name: webhooks_created_by_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX webhooks_created_by_index ON public.webhooks USING btree (created_by);


--
-- Name: webhooks_is_active_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX webhooks_is_active_index ON public.webhooks USING btree (is_active);


--
-- Name: wishlist_items_deleted_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX wishlist_items_deleted_at_index ON public.wishlist_items USING btree (deleted_at);


--
-- Name: wishlist_items_product_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX wishlist_items_product_id_index ON public.wishlist_items USING btree (product_id);


--
-- Name: wishlist_items_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX wishlist_items_user_id_index ON public.wishlist_items USING btree (user_id);


--
-- Name: api_keys api_keys_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.api_keys
    ADD CONSTRAINT api_keys_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: banners banners_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: blog_posts blog_posts_author_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blog_posts
    ADD CONSTRAINT blog_posts_author_id_foreign FOREIGN KEY (author_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: cart_items cart_items_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: cart_items cart_items_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: categories categories_parent_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_parent_id_foreign FOREIGN KEY (parent_id) REFERENCES public.categories(id);


--
-- Name: categories categories_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: content_flags content_flags_reported_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.content_flags
    ADD CONSTRAINT content_flags_reported_by_foreign FOREIGN KEY (reported_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: content_flags content_flags_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.content_flags
    ADD CONSTRAINT content_flags_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: conversation_typing conversation_typing_conversation_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversation_typing
    ADD CONSTRAINT conversation_typing_conversation_id_foreign FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;


--
-- Name: conversation_typing conversation_typing_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversation_typing
    ADD CONSTRAINT conversation_typing_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: conversations conversations_customer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_customer_id_foreign FOREIGN KEY (customer_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: conversations conversations_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;


--
-- Name: conversations conversations_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: coupon_usage coupon_usage_coupon_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupon_usage
    ADD CONSTRAINT coupon_usage_coupon_id_foreign FOREIGN KEY (coupon_id) REFERENCES public.coupons(id) ON DELETE CASCADE;


--
-- Name: coupon_usage coupon_usage_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupon_usage
    ADD CONSTRAINT coupon_usage_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: coupon_usage coupon_usage_tenant_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupon_usage
    ADD CONSTRAINT coupon_usage_tenant_id_foreign FOREIGN KEY (tenant_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: coupon_usage coupon_usage_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupon_usage
    ADD CONSTRAINT coupon_usage_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: coupons coupons_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: customer_segments customer_segments_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.customer_segments
    ADD CONSTRAINT customer_segments_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: deep_link_clicks deep_link_clicks_deep_link_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deep_link_clicks
    ADD CONSTRAINT deep_link_clicks_deep_link_id_foreign FOREIGN KEY (deep_link_id) REFERENCES public.deep_links(id) ON DELETE CASCADE;


--
-- Name: deep_link_clicks deep_link_clicks_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deep_link_clicks
    ADD CONSTRAINT deep_link_clicks_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: deep_links deep_links_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deep_links
    ADD CONSTRAINT deep_links_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: device_tokens device_tokens_tenant_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_tokens
    ADD CONSTRAINT device_tokens_tenant_id_foreign FOREIGN KEY (tenant_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: device_tokens device_tokens_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.device_tokens
    ADD CONSTRAINT device_tokens_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: email_analytics email_analytics_campaign_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_analytics
    ADD CONSTRAINT email_analytics_campaign_id_foreign FOREIGN KEY (campaign_id) REFERENCES public.email_campaigns(id) ON DELETE CASCADE;


--
-- Name: email_analytics email_analytics_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_analytics
    ADD CONSTRAINT email_analytics_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: email_campaigns email_campaigns_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_campaigns
    ADD CONSTRAINT email_campaigns_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: email_otp_codes email_otp_codes_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_otp_codes
    ADD CONSTRAINT email_otp_codes_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: email_templates email_templates_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: featured_items featured_items_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.featured_items
    ADD CONSTRAINT featured_items_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: knowledge_base_articles knowledge_base_articles_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knowledge_base_articles
    ADD CONSTRAINT knowledge_base_articles_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: knowledge_base_articles knowledge_base_articles_updated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.knowledge_base_articles
    ADD CONSTRAINT knowledge_base_articles_updated_by_foreign FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: loyalty_memberships loyalty_memberships_current_tier_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_memberships
    ADD CONSTRAINT loyalty_memberships_current_tier_id_foreign FOREIGN KEY (current_tier_id) REFERENCES public.loyalty_tiers(id) ON DELETE SET NULL;


--
-- Name: loyalty_memberships loyalty_memberships_program_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_memberships
    ADD CONSTRAINT loyalty_memberships_program_id_foreign FOREIGN KEY (program_id) REFERENCES public.loyalty_programs(id) ON DELETE CASCADE;


--
-- Name: loyalty_memberships loyalty_memberships_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_memberships
    ADD CONSTRAINT loyalty_memberships_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: loyalty_rewards loyalty_rewards_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_rewards
    ADD CONSTRAINT loyalty_rewards_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;


--
-- Name: loyalty_rewards loyalty_rewards_program_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_rewards
    ADD CONSTRAINT loyalty_rewards_program_id_foreign FOREIGN KEY (program_id) REFERENCES public.loyalty_programs(id) ON DELETE CASCADE;


--
-- Name: loyalty_tiers loyalty_tiers_program_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loyalty_tiers
    ADD CONSTRAINT loyalty_tiers_program_id_foreign FOREIGN KEY (program_id) REFERENCES public.loyalty_programs(id) ON DELETE CASCADE;


--
-- Name: media_access_logs media_access_logs_media_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media_access_logs
    ADD CONSTRAINT media_access_logs_media_id_foreign FOREIGN KEY (media_id) REFERENCES public.media_files(id) ON DELETE CASCADE;


--
-- Name: media_access_logs media_access_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media_access_logs
    ADD CONSTRAINT media_access_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: media_files media_files_uploaded_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media_files
    ADD CONSTRAINT media_files_uploaded_by_foreign FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: media_processing_jobs media_processing_jobs_media_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media_processing_jobs
    ADD CONSTRAINT media_processing_jobs_media_id_foreign FOREIGN KEY (media_id) REFERENCES public.media_files(id) ON DELETE CASCADE;


--
-- Name: messages messages_conversation_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_conversation_id_foreign FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;


--
-- Name: messages messages_sender_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_sender_id_foreign FOREIGN KEY (sender_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: mobile_user_preferences mobile_user_preferences_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.mobile_user_preferences
    ADD CONSTRAINT mobile_user_preferences_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: newsletter_subscriptions newsletter_subscriptions_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.newsletter_subscriptions
    ADD CONSTRAINT newsletter_subscriptions_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_device_token_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_device_token_id_foreign FOREIGN KEY (device_token_id) REFERENCES public.device_tokens(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_related_coupon_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_related_coupon_id_foreign FOREIGN KEY (related_coupon_id) REFERENCES public.coupons(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_related_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_related_order_id_foreign FOREIGN KEY (related_order_id) REFERENCES public.orders(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_related_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_related_product_id_foreign FOREIGN KEY (related_product_id) REFERENCES public.products(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_related_ticket_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_related_ticket_id_foreign FOREIGN KEY (related_ticket_id) REFERENCES public.tickets(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_tenant_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_tenant_id_foreign FOREIGN KEY (tenant_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: offline_cache_logs offline_cache_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offline_cache_logs
    ADD CONSTRAINT offline_cache_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: offline_sync_queue offline_sync_queue_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offline_sync_queue
    ADD CONSTRAINT offline_sync_queue_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: order_items order_items_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: order_reviews order_reviews_customer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_reviews
    ADD CONSTRAINT order_reviews_customer_id_foreign FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: order_reviews order_reviews_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_reviews
    ADD CONSTRAINT order_reviews_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: order_reviews order_reviews_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_reviews
    ADD CONSTRAINT order_reviews_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: order_status_history order_status_history_changed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_changed_by_foreign FOREIGN KEY (changed_by) REFERENCES public.users(id);


--
-- Name: order_status_history order_status_history_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: orders orders_cod_collected_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_cod_collected_by_foreign FOREIGN KEY (cod_collected_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: orders orders_confirmed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_confirmed_by_foreign FOREIGN KEY (confirmed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: orders orders_customer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_customer_id_foreign FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: orders orders_payment_collected_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_payment_collected_by_foreign FOREIGN KEY (payment_collected_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: orders orders_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: payments payments_customer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_customer_id_foreign FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: payments payments_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: payments payments_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: platform_revenue_transactions platform_revenue_transactions_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.platform_revenue_transactions
    ADD CONSTRAINT platform_revenue_transactions_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: product_reviews product_reviews_customer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_reviews
    ADD CONSTRAINT product_reviews_customer_id_foreign FOREIGN KEY (customer_id) REFERENCES public.users(id);


--
-- Name: product_reviews product_reviews_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_reviews
    ADD CONSTRAINT product_reviews_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: product_reviews product_reviews_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_reviews
    ADD CONSTRAINT product_reviews_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: product_variants product_variants_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: products products_category_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_foreign FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: products products_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: products products_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id);


--
-- Name: push_notification_logs push_notification_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.push_notification_logs
    ADD CONSTRAINT push_notification_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referral_codes referral_codes_referrer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_codes
    ADD CONSTRAINT referral_codes_referrer_id_foreign FOREIGN KEY (referrer_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referral_codes referral_codes_tenant_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_codes
    ADD CONSTRAINT referral_codes_tenant_id_foreign FOREIGN KEY (tenant_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referral_rewards referral_rewards_referral_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_rewards
    ADD CONSTRAINT referral_rewards_referral_id_foreign FOREIGN KEY (referral_id) REFERENCES public.referrals(id) ON DELETE CASCADE;


--
-- Name: referral_rewards referral_rewards_tenant_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_rewards
    ADD CONSTRAINT referral_rewards_tenant_id_foreign FOREIGN KEY (tenant_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referral_rewards referral_rewards_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referral_rewards
    ADD CONSTRAINT referral_rewards_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referrals referrals_referral_code_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referral_code_id_foreign FOREIGN KEY (referral_code_id) REFERENCES public.referral_codes(id) ON DELETE CASCADE;


--
-- Name: referrals referrals_referred_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referred_id_foreign FOREIGN KEY (referred_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referrals referrals_referrer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_referrer_id_foreign FOREIGN KEY (referrer_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referrals referrals_tenant_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_tenant_id_foreign FOREIGN KEY (tenant_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: referrals referrals_triggering_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.referrals
    ADD CONSTRAINT referrals_triggering_order_id_foreign FOREIGN KEY (triggering_order_id) REFERENCES public.orders(id) ON DELETE SET NULL;


--
-- Name: report_exports report_exports_generated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.report_exports
    ADD CONSTRAINT report_exports_generated_by_foreign FOREIGN KEY (generated_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: report_exports report_exports_scheduled_report_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.report_exports
    ADD CONSTRAINT report_exports_scheduled_report_id_foreign FOREIGN KEY (scheduled_report_id) REFERENCES public.scheduled_reports(id) ON DELETE SET NULL;


--
-- Name: review_helpfulness review_helpfulness_review_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_helpfulness
    ADD CONSTRAINT review_helpfulness_review_id_foreign FOREIGN KEY (review_id) REFERENCES public.product_reviews(id) ON DELETE CASCADE;


--
-- Name: review_helpfulness review_helpfulness_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_helpfulness
    ADD CONSTRAINT review_helpfulness_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: review_reports review_reports_reporter_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_reporter_id_foreign FOREIGN KEY (reporter_id) REFERENCES public.users(id);


--
-- Name: review_reports review_reports_review_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_review_id_foreign FOREIGN KEY (review_id) REFERENCES public.product_reviews(id) ON DELETE CASCADE;


--
-- Name: review_reports review_reports_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.review_reports
    ADD CONSTRAINT review_reports_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: scheduled_reports scheduled_reports_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.scheduled_reports
    ADD CONSTRAINT scheduled_reports_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: security_logs security_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.security_logs
    ADD CONSTRAINT security_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: shipping_rates shipping_rates_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipping_rates
    ADD CONSTRAINT shipping_rates_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;


--
-- Name: shipping_rates shipping_rates_zone_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipping_rates
    ADD CONSTRAINT shipping_rates_zone_id_foreign FOREIGN KEY (zone_id) REFERENCES public.shipping_zones(id) ON DELETE CASCADE;


--
-- Name: shipping_zones shipping_zones_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipping_zones
    ADD CONSTRAINT shipping_zones_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: stock_movements stock_movements_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: stock_movements stock_movements_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: stores stores_owner_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stores
    ADD CONSTRAINT stores_owner_id_foreign FOREIGN KEY (owner_id) REFERENCES public.users(id);


--
-- Name: system_logs system_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_logs
    ADD CONSTRAINT system_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: ticket_messages ticket_messages_ticket_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_ticket_id_foreign FOREIGN KEY (ticket_id) REFERENCES public.tickets(id) ON DELETE CASCADE;


--
-- Name: ticket_messages ticket_messages_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: tickets tickets_assigned_to_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_assigned_to_foreign FOREIGN KEY (assigned_to) REFERENCES public.users(id);


--
-- Name: tickets tickets_escalated_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_escalated_by_foreign FOREIGN KEY (escalated_by) REFERENCES public.users(id);


--
-- Name: tickets tickets_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: tickets tickets_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: tickets tickets_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: user_addresses user_addresses_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_addresses
    ADD CONSTRAINT user_addresses_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_applications vendor_applications_approved_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_applications
    ADD CONSTRAINT vendor_applications_approved_by_foreign FOREIGN KEY (approved_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: vendor_applications vendor_applications_rejected_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_applications
    ADD CONSTRAINT vendor_applications_rejected_by_foreign FOREIGN KEY (rejected_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: vendor_applications vendor_applications_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_applications
    ADD CONSTRAINT vendor_applications_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_balance_transactions vendor_balance_transactions_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_balance_transactions
    ADD CONSTRAINT vendor_balance_transactions_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_balances vendor_balances_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_balances
    ADD CONSTRAINT vendor_balances_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;


--
-- Name: vendor_carriers vendor_carriers_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_carriers
    ADD CONSTRAINT vendor_carriers_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_cod_debts vendor_cod_debts_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_cod_debts
    ADD CONSTRAINT vendor_cod_debts_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: vendor_cod_debts vendor_cod_debts_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_cod_debts
    ADD CONSTRAINT vendor_cod_debts_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_commission_payments vendor_commission_payments_debt_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_commission_payments
    ADD CONSTRAINT vendor_commission_payments_debt_id_foreign FOREIGN KEY (debt_id) REFERENCES public.vendor_cod_debts(id) ON DELETE CASCADE;


--
-- Name: vendor_commission_payments vendor_commission_payments_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_commission_payments
    ADD CONSTRAINT vendor_commission_payments_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: vendor_commission_payments vendor_commission_payments_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_commission_payments
    ADD CONSTRAINT vendor_commission_payments_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_notifications vendor_notifications_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_notifications
    ADD CONSTRAINT vendor_notifications_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;


--
-- Name: vendor_notifications vendor_notifications_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_notifications
    ADD CONSTRAINT vendor_notifications_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_payment_methods vendor_payment_methods_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payment_methods
    ADD CONSTRAINT vendor_payment_methods_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;


--
-- Name: vendor_payment_methods vendor_payment_methods_verified_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payment_methods
    ADD CONSTRAINT vendor_payment_methods_verified_by_foreign FOREIGN KEY (verified_by) REFERENCES public.users(id);


--
-- Name: vendor_payment_obligations vendor_payment_obligations_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payment_obligations
    ADD CONSTRAINT vendor_payment_obligations_order_id_foreign FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: vendor_payment_obligations vendor_payment_obligations_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payment_obligations
    ADD CONSTRAINT vendor_payment_obligations_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_payouts vendor_payouts_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payouts
    ADD CONSTRAINT vendor_payouts_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: vendor_payouts vendor_payouts_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_payouts
    ADD CONSTRAINT vendor_payouts_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;


--
-- Name: vendor_requests vendor_requests_reviewed_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_requests
    ADD CONSTRAINT vendor_requests_reviewed_by_foreign FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: vendor_requests vendor_requests_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_requests
    ADD CONSTRAINT vendor_requests_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendor_sanctions vendor_sanctions_appeal_resolved_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_sanctions
    ADD CONSTRAINT vendor_sanctions_appeal_resolved_by_foreign FOREIGN KEY (appeal_resolved_by) REFERENCES public.users(id);


--
-- Name: vendor_sanctions vendor_sanctions_issued_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_sanctions
    ADD CONSTRAINT vendor_sanctions_issued_by_foreign FOREIGN KEY (issued_by) REFERENCES public.users(id);


--
-- Name: vendor_sanctions vendor_sanctions_lifted_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_sanctions
    ADD CONSTRAINT vendor_sanctions_lifted_by_foreign FOREIGN KEY (lifted_by) REFERENCES public.users(id);


--
-- Name: vendor_sanctions vendor_sanctions_related_order_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_sanctions
    ADD CONSTRAINT vendor_sanctions_related_order_id_foreign FOREIGN KEY (related_order_id) REFERENCES public.orders(id);


--
-- Name: vendor_sanctions vendor_sanctions_related_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_sanctions
    ADD CONSTRAINT vendor_sanctions_related_product_id_foreign FOREIGN KEY (related_product_id) REFERENCES public.products(id);


--
-- Name: vendor_sanctions vendor_sanctions_vendor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendor_sanctions
    ADD CONSTRAINT vendor_sanctions_vendor_id_foreign FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;


--
-- Name: vendors vendors_approved_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_approved_by_foreign FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: vendors vendors_store_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_store_id_foreign FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE SET NULL;


--
-- Name: vendors vendors_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: vendors vendors_vendor_request_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_vendor_request_id_foreign FOREIGN KEY (vendor_request_id) REFERENCES public.vendor_requests(id);


--
-- Name: vendors vendors_verified_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vendors
    ADD CONSTRAINT vendors_verified_by_foreign FOREIGN KEY (verified_by) REFERENCES public.users(id);


--
-- Name: webhook_deliveries webhook_deliveries_webhook_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_deliveries
    ADD CONSTRAINT webhook_deliveries_webhook_id_foreign FOREIGN KEY (webhook_id) REFERENCES public.webhooks(id) ON DELETE CASCADE;


--
-- Name: webhooks webhooks_created_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhooks
    ADD CONSTRAINT webhooks_created_by_foreign FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: wishlist_items wishlist_items_product_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT wishlist_items_product_id_foreign FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: wishlist_items wishlist_items_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT wishlist_items_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 6eech6EwhxW6NeVqm1NljqmxOeIz1oajRugjZpNWKjpEw8Rp3VnoeopicDG7OTP

