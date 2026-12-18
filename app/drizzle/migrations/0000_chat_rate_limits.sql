CREATE TABLE public.chat_rate_limits (
  key_hash text NOT NULL,
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 1,
  PRIMARY KEY (key_hash, window_start)
);

CREATE INDEX chat_rate_limits_window_start_idx ON public.chat_rate_limits (window_start);

GRANT ALL ON public.chat_rate_limits TO service_role;

ALTER TABLE public.chat_rate_limits ENABLE ROW LEVEL SECURITY;
-- Sin políticas a propósito: solo el servidor (service_role) usa esta tabla.

CREATE FUNCTION public.check_chat_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_window timestamptz;
  v_count integer;
BEGIN
  v_window := to_timestamp(floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds);

  INSERT INTO public.chat_rate_limits (key_hash, window_start, request_count)
  VALUES (p_key, v_window, 1)
  ON CONFLICT (key_hash, window_start)
  DO UPDATE SET request_count = public.chat_rate_limits.request_count + 1
  RETURNING request_count INTO v_count;

  DELETE FROM public.chat_rate_limits WHERE window_start < now() - interval '2 days';

  RETURN v_count <= p_limit;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_chat_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_chat_rate_limit(text, integer, integer) TO service_role;