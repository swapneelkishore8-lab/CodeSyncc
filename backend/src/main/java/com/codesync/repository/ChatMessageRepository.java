package com.codesync.repository;

import com.codesync.model.ChatMessage;
import com.codesync.model.Room;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {
    Page<ChatMessage> findByRoomOrderByCreatedAtDesc(Room room, Pageable pageable);
}

