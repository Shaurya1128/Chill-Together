-- Database Functions and Triggers for ChillTogether
-- These provide automated functionality and data validation

-- Function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_room_settings_updated_at BEFORE UPDATE ON room_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically set the room creator as host when creating a room
CREATE OR REPLACE FUNCTION auto_add_room_creator_as_host()
RETURNS TRIGGER AS $$
BEGIN
    -- Only add creator as host if created_by is not null (authenticated user)
    -- And only if not already exists
    IF NEW.created_by IS NOT NULL THEN
        INSERT INTO participants (room_id, user_id, is_host, is_moderator, is_active)
        VALUES (NEW.id, NEW.created_by, true, true, true)
        ON CONFLICT (room_id, user_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-add room creator as host
CREATE TRIGGER auto_add_room_creator_as_host_trigger
    AFTER INSERT ON rooms
    FOR EACH ROW EXECUTE FUNCTION auto_add_room_creator_as_host();

-- Function to update user's last_active_at when they perform actions
CREATE OR REPLACE FUNCTION update_user_last_active()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users 
    SET last_active_at = NOW(), is_online = true 
    WHERE id = COALESCE(NEW.user_id, NEW.sender_id, NEW.id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Triggers to update last_active_at
CREATE TRIGGER update_user_last_active_on_message
    AFTER INSERT OR UPDATE ON messages
    FOR EACH ROW EXECUTE FUNCTION update_user_last_active();

CREATE TRIGGER update_user_last_active_on_participant
    AFTER INSERT OR UPDATE ON participants
    FOR EACH ROW EXECUTE FUNCTION update_user_last_active();

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM user_sessions WHERE expires_at < NOW();
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Function to validate room capacity
CREATE OR REPLACE FUNCTION check_room_capacity()
RETURNS TRIGGER AS $$
DECLARE
    current_participants INTEGER;
    max_capacity INTEGER;
BEGIN
    -- Get current participant count and room capacity
    SELECT COUNT(*), r.max_participants
    INTO current_participants, max_capacity
    FROM participants p
    JOIN rooms r ON p.room_id = r.id
    WHERE p.room_id = NEW.room_id AND p.is_active = true AND r.id = NEW.room_id
    GROUP BY r.max_participants;
    
    -- Check if adding this participant would exceed capacity
    IF current_participants >= max_capacity THEN
        RAISE EXCEPTION 'Room capacity exceeded. Maximum participants: %', max_capacity;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to check room capacity before adding participants
CREATE TRIGGER check_room_capacity_trigger
    BEFORE INSERT ON participants
    FOR EACH ROW EXECUTE FUNCTION check_room_capacity();

-- Function to log room events (join/leave/create)
CREATE OR REPLACE FUNCTION log_room_event()
RETURNS TRIGGER AS $$
DECLARE
    event_type TEXT;
    user_name TEXT;
    room_name TEXT;
BEGIN
    -- Determine event type
    IF TG_OP = 'INSERT' THEN
        event_type = 'joined';
    ELSIF TG_OP = 'UPDATE' AND OLD.is_active = true AND NEW.is_active = false THEN
        event_type = 'left';
    ELSE
        RETURN COALESCE(NEW, OLD);
    END IF;
    
    -- Get user and room names
    SELECT u.name, r.name INTO user_name, room_name
    FROM users u, rooms r
    WHERE u.id = COALESCE(NEW.user_id, OLD.user_id) 
    AND r.id = COALESCE(NEW.room_id, OLD.room_id);
    
    -- Insert system message
    INSERT INTO messages (room_id, sender_id, content, message_type)
    VALUES (
        COALESCE(NEW.room_id, OLD.room_id),
        COALESCE(NEW.user_id, OLD.user_id),
        user_name || ' ' || event_type || ' the room',
        'system'
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to log room events
CREATE TRIGGER log_room_event_trigger
    AFTER INSERT OR UPDATE ON participants
    FOR EACH ROW EXECUTE FUNCTION log_room_event();

-- Function to validate message content
CREATE OR REPLACE FUNCTION validate_message_content()
RETURNS TRIGGER AS $$
BEGIN
    -- Check message length
    IF length(NEW.content) > 2000 THEN
        RAISE EXCEPTION 'Message content too long. Maximum 2000 characters allowed.';
    END IF;
    
    -- Prevent empty messages
    IF trim(NEW.content) = '' THEN
        RAISE EXCEPTION 'Message content cannot be empty.';
    END IF;
    
    -- Set timestamp if not provided
    IF NEW.timestamp IS NULL THEN
        NEW.timestamp = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to validate messages
CREATE TRIGGER validate_message_content_trigger
    BEFORE INSERT OR UPDATE ON messages
    FOR EACH ROW EXECUTE FUNCTION validate_message_content();

-- Function to ensure only one host per room (optional business rule)
CREATE OR REPLACE FUNCTION ensure_single_host_per_room()
RETURNS TRIGGER AS $$
BEGIN
    -- If setting someone as host, remove host status from others in the same room
    IF NEW.is_host = true AND (OLD IS NULL OR OLD.is_host = false) THEN
        UPDATE participants 
        SET is_host = false 
        WHERE room_id = NEW.room_id AND user_id != NEW.user_id AND is_host = true;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to ensure single host (comment out if multiple hosts are allowed)
-- CREATE TRIGGER ensure_single_host_per_room_trigger
--     BEFORE INSERT OR UPDATE ON participants
--     FOR EACH ROW EXECUTE FUNCTION ensure_single_host_per_room();

-- Function to get room statistics
CREATE OR REPLACE FUNCTION get_room_stats(room_uuid UUID)
RETURNS TABLE(
    participant_count BIGINT,
    message_count BIGINT,
    active_participants BIGINT,
    host_name TEXT,
    created_by_name TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM participants WHERE room_id = room_uuid) as participant_count,
        (SELECT COUNT(*) FROM messages WHERE room_id = room_uuid) as message_count,
        (SELECT COUNT(*) FROM participants WHERE room_id = room_uuid AND is_active = true) as active_participants,
        (SELECT u.name FROM participants p JOIN users u ON p.user_id = u.id 
         WHERE p.room_id = room_uuid AND p.is_host = true AND p.is_active = true LIMIT 1) as host_name,
        (SELECT u.name FROM rooms r JOIN users u ON r.created_by = u.id 
         WHERE r.id = room_uuid) as created_by_name;
END;
$$ LANGUAGE plpgsql;

-- Function to get user's active rooms
CREATE OR REPLACE FUNCTION get_user_active_rooms(user_uuid UUID)
RETURNS TABLE(
    room_id UUID,
    room_name TEXT,
    room_description TEXT,
    is_host BOOLEAN,
    is_moderator BOOLEAN,
    participant_count BIGINT,
    last_message_time TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.id as room_id,
        r.name as room_name,
        r.description as room_description,
        p.is_host,
        p.is_moderator,
        (SELECT COUNT(*) FROM participants p2 WHERE p2.room_id = r.id AND p2.is_active = true) as participant_count,
        (SELECT MAX(m.timestamp) FROM messages m WHERE m.room_id = r.id) as last_message_time
    FROM rooms r
    JOIN participants p ON r.id = p.room_id
    WHERE p.user_id = user_uuid AND p.is_active = true AND r.is_active = true
    ORDER BY last_message_time DESC NULLS LAST;
END;
$$ LANGUAGE plpgsql;

-- Function to search rooms by name or description
CREATE OR REPLACE FUNCTION search_public_rooms(search_term TEXT, limit_count INTEGER DEFAULT 20)
RETURNS TABLE(
    room_id UUID,
    room_name TEXT,
    room_description TEXT,
    created_by_name TEXT,
    participant_count BIGINT,
    created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        r.id as room_id,
        r.name as room_name,
        r.description as room_description,
        u.name as created_by_name,
        (SELECT COUNT(*) FROM participants p WHERE p.room_id = r.id AND p.is_active = true) as participant_count,
        r.created_at
    FROM rooms r
    JOIN users u ON r.created_by = u.id
    WHERE
        r.is_active = true
        AND r.is_private = false
        AND (
            r.name ILIKE '%' || search_term || '%'
            OR r.description ILIKE '%' || search_term || '%'
        )
    ORDER BY participant_count DESC, r.created_at DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to log admin actions
CREATE OR REPLACE FUNCTION log_admin_action(
    p_admin_id UUID,
    p_action VARCHAR(100),
    p_target_type VARCHAR(50),
    p_target_id UUID,
    p_details TEXT,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    log_id UUID;
BEGIN
    INSERT INTO admin_logs (admin_id, action, target_type, target_id, details, ip_address, user_agent)
    VALUES (p_admin_id, p_action, p_target_type, p_target_id, p_details, p_ip_address, p_user_agent)
    RETURNING id INTO log_id;

    RETURN log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get admin statistics
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS TABLE (
    total_users BIGINT,
    active_users BIGINT,
    total_rooms BIGINT,
    active_rooms BIGINT,
    total_messages BIGINT,
    banned_users BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM users WHERE is_online = true) as active_users,
        (SELECT COUNT(*) FROM rooms) as total_rooms,
        (SELECT COUNT(*) FROM rooms WHERE is_active = true) as active_rooms,
        (SELECT COUNT(*) FROM messages) as total_messages,
        (SELECT COUNT(*) FROM users WHERE status = 'banned') as banned_users;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to automatically clean up old admin logs (older than 1 year)
CREATE OR REPLACE FUNCTION cleanup_old_admin_logs() RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM admin_logs
    WHERE created_at < NOW() - INTERVAL '1 year';

    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record system metrics
CREATE OR REPLACE FUNCTION record_system_metric(
    p_metric_name VARCHAR(100),
    p_metric_value NUMERIC DEFAULT NULL,
    p_metric_data JSONB DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    metric_id UUID;
BEGIN
    INSERT INTO system_metrics (metric_name, metric_value, metric_data)
    VALUES (p_metric_name, p_metric_value, p_metric_data)
    RETURNING id INTO metric_id;

    RETURN metric_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
