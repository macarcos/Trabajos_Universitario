export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      archivos_chat: {
        Row: {
          id: string
          id_mensaje: string
          tamano_bytes: number
          tipo: Database["public"]["Enums"]["tipo_archivo_chat"]
          tipo_mime: string
          url: string
        }
        Insert: {
          id?: string
          id_mensaje: string
          tamano_bytes: number
          tipo: Database["public"]["Enums"]["tipo_archivo_chat"]
          tipo_mime: string
          url: string
        }
        Update: {
          id?: string
          id_mensaje?: string
          tamano_bytes?: number
          tipo?: Database["public"]["Enums"]["tipo_archivo_chat"]
          tipo_mime?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "archivos_chat_id_mensaje_fkey"
            columns: ["id_mensaje"]
            isOneToOne: false
            referencedRelation: "mensajes"
            referencedColumns: ["id"]
          },
        ]
      }
      comidas: {
        Row: {
          calorias: number | null
          carbohidratos_g: number | null
          descripcion: string | null
          grasas_g: number | null
          id: string
          id_dieta: string
          nombre: string
          orden: number
          proteinas_g: number | null
        }
        Insert: {
          calorias?: number | null
          carbohidratos_g?: number | null
          descripcion?: string | null
          grasas_g?: number | null
          id?: string
          id_dieta: string
          nombre: string
          orden: number
          proteinas_g?: number | null
        }
        Update: {
          calorias?: number | null
          carbohidratos_g?: number | null
          descripcion?: string | null
          grasas_g?: number | null
          id?: string
          id_dieta?: string
          nombre?: string
          orden?: number
          proteinas_g?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "comidas_id_dieta_fkey"
            columns: ["id_dieta"]
            isOneToOne: false
            referencedRelation: "dietas"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          created_at: string
          id: number
        }
        Insert: {
          created_at?: string
          id?: number
        }
        Update: {
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      creditos_ciclo: {
        Row: {
          activo: boolean
          ciclo_fin: string
          ciclo_inicio: string
          costo_real_usd: number
          creado_en: string
          creditos_asignados: number
          creditos_usados: number
          id: string
          id_suscripcion: string
          tokens_reales_usados: number
        }
        Insert: {
          activo?: boolean
          ciclo_fin: string
          ciclo_inicio: string
          costo_real_usd?: number
          creado_en?: string
          creditos_asignados: number
          creditos_usados?: number
          id?: string
          id_suscripcion: string
          tokens_reales_usados?: number
        }
        Update: {
          activo?: boolean
          ciclo_fin?: string
          ciclo_inicio?: string
          costo_real_usd?: number
          creado_en?: string
          creditos_asignados?: number
          creditos_usados?: number
          id?: string
          id_suscripcion?: string
          tokens_reales_usados?: number
        }
        Relationships: [
          {
            foreignKeyName: "creditos_ciclo_id_suscripcion_fkey"
            columns: ["id_suscripcion"]
            isOneToOne: false
            referencedRelation: "suscripciones"
            referencedColumns: ["id"]
          },
        ]
      }
      dietas: {
        Row: {
          calorias_objetivo: number | null
          creado_en: string
          generada_por_ia: boolean
          id: string
          id_perfil: string
          nombre: string
        }
        Insert: {
          calorias_objetivo?: number | null
          creado_en?: string
          generada_por_ia?: boolean
          id?: string
          id_perfil: string
          nombre: string
        }
        Update: {
          calorias_objetivo?: number | null
          creado_en?: string
          generada_por_ia?: boolean
          id?: string
          id_perfil?: string
          nombre?: string
        }
        Relationships: [
          {
            foreignKeyName: "dietas_id_perfil_fkey"
            columns: ["id_perfil"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ejercicios: {
        Row: {
          creado_en: string
          creado_por: string | null
          equipo: string | null
          grupo_muscular: string
          id: string
          instrucciones: string | null
          licencia: string | null
          nombre: string
          url_imagen: string | null
        }
        Insert: {
          creado_en?: string
          creado_por?: string | null
          equipo?: string | null
          grupo_muscular: string
          id?: string
          instrucciones?: string | null
          licencia?: string | null
          nombre: string
          url_imagen?: string | null
        }
        Update: {
          creado_en?: string
          creado_por?: string | null
          equipo?: string | null
          grupo_muscular?: string
          id?: string
          instrucciones?: string | null
          licencia?: string | null
          nombre?: string
          url_imagen?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ejercicios_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      entrenador_estudiante: {
        Row: {
          creado_en: string
          id: string
          id_entrenador: string
          id_estudiante: string
        }
        Insert: {
          creado_en?: string
          id?: string
          id_entrenador: string
          id_estudiante: string
        }
        Update: {
          creado_en?: string
          id?: string
          id_entrenador?: string
          id_estudiante?: string
        }
        Relationships: [
          {
            foreignKeyName: "entrenador_estudiante_id_entrenador_fkey"
            columns: ["id_entrenador"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entrenador_estudiante_id_estudiante_fkey"
            columns: ["id_estudiante"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos_ia: {
        Row: {
          costo_usd: number
          creado_en: string
          creditos_gastados: number
          id: string
          id_perfil: string
          tipo: Database["public"]["Enums"]["tipo_generacion_ia"]
          tokens_entrada: number
          tokens_salida: number
        }
        Insert: {
          costo_usd?: number
          creado_en?: string
          creditos_gastados: number
          id?: string
          id_perfil: string
          tipo: Database["public"]["Enums"]["tipo_generacion_ia"]
          tokens_entrada?: number
          tokens_salida?: number
        }
        Update: {
          costo_usd?: number
          creado_en?: string
          creditos_gastados?: number
          id?: string
          id_perfil?: string
          tipo?: Database["public"]["Enums"]["tipo_generacion_ia"]
          tokens_entrada?: number
          tokens_salida?: number
        }
        Relationships: [
          {
            foreignKeyName: "eventos_ia_id_perfil_fkey"
            columns: ["id_perfil"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      logs_seguridad: {
        Row: {
          creado_en: string
          detalles: Json | null
          evento: string
          id: string
          ip_address: string | null
          user_agent: string | null
          usuario_id: string | null
        }
        Insert: {
          creado_en?: string
          detalles?: Json | null
          evento: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          usuario_id?: string | null
        }
        Update: {
          creado_en?: string
          detalles?: Json | null
          evento?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "logs_seguridad_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mensajes: {
        Row: {
          contenido: string | null
          creado_en: string
          id: string
          id_destinatario: string
          id_remitente: string
          leido: boolean
          media_nombre: string | null
          media_tamano_bytes: number | null
          media_url: string | null
          tipo: string
        }
        Insert: {
          contenido?: string | null
          creado_en?: string
          id?: string
          id_destinatario: string
          id_remitente: string
          leido?: boolean
          media_nombre?: string | null
          media_tamano_bytes?: number | null
          media_url?: string | null
          tipo?: string
        }
        Update: {
          contenido?: string | null
          creado_en?: string
          id?: string
          id_destinatario?: string
          id_remitente?: string
          leido?: boolean
          media_nombre?: string | null
          media_tamano_bytes?: number | null
          media_url?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensajes_id_destinatario_fkey"
            columns: ["id_destinatario"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensajes_id_remitente_fkey"
            columns: ["id_remitente"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          actualizado_en: string
          altura_cm: number | null
          avatar_url: string | null
          bloqueado: boolean
          codigo_invitacion: string | null
          creado_en: string
          dias_entrenamiento: number | null
          email: string | null
          email_verificado: boolean
          fecha_nacimiento: string | null
          genero: string | null
          id: string
          idioma: string
          nivel: string | null
          nombre_completo: string
          objetivo: Database["public"]["Enums"]["objetivo_fitness"] | null
          onboarding_completado: boolean
          peso_kg: number | null
          restricciones_alimentarias: Json | null
          rol: Database["public"]["Enums"]["rol_usuario"]
        }
        Insert: {
          actualizado_en?: string
          altura_cm?: number | null
          avatar_url?: string | null
          bloqueado?: boolean
          codigo_invitacion?: string | null
          creado_en?: string
          dias_entrenamiento?: number | null
          email?: string | null
          email_verificado?: boolean
          fecha_nacimiento?: string | null
          genero?: string | null
          id: string
          idioma?: string
          nivel?: string | null
          nombre_completo: string
          objetivo?: Database["public"]["Enums"]["objetivo_fitness"] | null
          onboarding_completado?: boolean
          peso_kg?: number | null
          restricciones_alimentarias?: Json | null
          rol?: Database["public"]["Enums"]["rol_usuario"]
        }
        Update: {
          actualizado_en?: string
          altura_cm?: number | null
          avatar_url?: string | null
          bloqueado?: boolean
          codigo_invitacion?: string | null
          creado_en?: string
          dias_entrenamiento?: number | null
          email?: string | null
          email_verificado?: boolean
          fecha_nacimiento?: string | null
          genero?: string | null
          id?: string
          idioma?: string
          nivel?: string | null
          nombre_completo?: string
          objetivo?: Database["public"]["Enums"]["objetivo_fitness"] | null
          onboarding_completado?: boolean
          peso_kg?: number | null
          restricciones_alimentarias?: Json | null
          rol?: Database["public"]["Enums"]["rol_usuario"]
        }
        Relationships: []
      }
      planes: {
        Row: {
          activo: boolean
          clave: Database["public"]["Enums"]["tipo_plan"]
          creditos_mensuales: number
          id: number
          max_estudiantes: number | null
          muestra_anuncios: boolean
          nombre: string
          precio_anual: number | null
          precio_mensual: number
          tope_gasto_ia_usd: number
        }
        Insert: {
          activo?: boolean
          clave: Database["public"]["Enums"]["tipo_plan"]
          creditos_mensuales?: number
          id?: never
          max_estudiantes?: number | null
          muestra_anuncios?: boolean
          nombre: string
          precio_anual?: number | null
          precio_mensual?: number
          tope_gasto_ia_usd?: number
        }
        Update: {
          activo?: boolean
          clave?: Database["public"]["Enums"]["tipo_plan"]
          creditos_mensuales?: number
          id?: never
          max_estudiantes?: number | null
          muestra_anuncios?: boolean
          nombre?: string
          precio_anual?: number | null
          precio_mensual?: number
          tope_gasto_ia_usd?: number
        }
        Relationships: []
      }
      recipes: {
        Row: {
          category: string
          country: string
          created_at: string | null
          history: string | null
          id: string
          image_url: string[] | null
          ingredients: string
          instructions: string
          lang: string
          slug: string
          title: string
          visit_count: number | null
        }
        Insert: {
          category: string
          country: string
          created_at?: string | null
          history?: string | null
          id?: string
          image_url?: string[] | null
          ingredients: string
          instructions: string
          lang: string
          slug: string
          title: string
          visit_count?: number | null
        }
        Update: {
          category?: string
          country?: string
          created_at?: string | null
          history?: string | null
          id?: string
          image_url?: string[] | null
          ingredients?: string
          instructions?: string
          lang?: string
          slug?: string
          title?: string
          visit_count?: number | null
        }
        Relationships: []
      }
      registros_entrenamiento: {
        Row: {
          creado_en: string
          id: string
          id_ejercicio: string | null
          id_perfil: string
          id_rutina: string | null
          numero_serie: number
          peso_usado_kg: number | null
          repeticiones_hechas: number
        }
        Insert: {
          creado_en?: string
          id?: string
          id_ejercicio?: string | null
          id_perfil: string
          id_rutina?: string | null
          numero_serie: number
          peso_usado_kg?: number | null
          repeticiones_hechas: number
        }
        Update: {
          creado_en?: string
          id?: string
          id_ejercicio?: string | null
          id_perfil?: string
          id_rutina?: string | null
          numero_serie?: number
          peso_usado_kg?: number | null
          repeticiones_hechas?: number
        }
        Relationships: [
          {
            foreignKeyName: "registros_entrenamiento_id_ejercicio_fkey"
            columns: ["id_ejercicio"]
            isOneToOne: false
            referencedRelation: "ejercicios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_entrenamiento_id_perfil_fkey"
            columns: ["id_perfil"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_entrenamiento_id_rutina_fkey"
            columns: ["id_rutina"]
            isOneToOne: false
            referencedRelation: "rutinas"
            referencedColumns: ["id"]
          },
        ]
      }
      rutina_ejercicios: {
        Row: {
          descanso_segundos: number | null
          fase: string | null
          id: string
          id_ejercicio: string
          id_rutina: string
          instrucciones: string | null
          orden: number
          peso_sugerido_kg: number | null
          pesos_series: Json | null
          repeticiones: number
          series: number
        }
        Insert: {
          descanso_segundos?: number | null
          fase?: string | null
          id?: string
          id_ejercicio: string
          id_rutina: string
          instrucciones?: string | null
          orden: number
          peso_sugerido_kg?: number | null
          pesos_series?: Json | null
          repeticiones: number
          series: number
        }
        Update: {
          descanso_segundos?: number | null
          fase?: string | null
          id?: string
          id_ejercicio?: string
          id_rutina?: string
          instrucciones?: string | null
          orden?: number
          peso_sugerido_kg?: number | null
          pesos_series?: Json | null
          repeticiones?: number
          series?: number
        }
        Relationships: [
          {
            foreignKeyName: "rutina_ejercicios_id_ejercicio_fkey"
            columns: ["id_ejercicio"]
            isOneToOne: false
            referencedRelation: "ejercicios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rutina_ejercicios_id_rutina_fkey"
            columns: ["id_rutina"]
            isOneToOne: false
            referencedRelation: "rutinas"
            referencedColumns: ["id"]
          },
        ]
      }
      rutinas: {
        Row: {
          asignada_por: string | null
          creado_en: string
          creado_por: string | null
          descripcion: string | null
          dias_por_semana: number | null
          duracion_estimada_min: number | null
          es_plantilla: boolean
          generada_por_ia: boolean
          id: string
          id_perfil: string
          modelo_ia: string | null
          nivel: string | null
          nombre: string
          objetivo: string | null
          plantilla_origen_id: string | null
          prompt_usado: string | null
          tokens_usados: number | null
        }
        Insert: {
          asignada_por?: string | null
          creado_en?: string
          creado_por?: string | null
          descripcion?: string | null
          dias_por_semana?: number | null
          duracion_estimada_min?: number | null
          es_plantilla?: boolean
          generada_por_ia?: boolean
          id?: string
          id_perfil: string
          modelo_ia?: string | null
          nivel?: string | null
          nombre: string
          objetivo?: string | null
          plantilla_origen_id?: string | null
          prompt_usado?: string | null
          tokens_usados?: number | null
        }
        Update: {
          asignada_por?: string | null
          creado_en?: string
          creado_por?: string | null
          descripcion?: string | null
          dias_por_semana?: number | null
          duracion_estimada_min?: number | null
          es_plantilla?: boolean
          generada_por_ia?: boolean
          id?: string
          id_perfil?: string
          modelo_ia?: string | null
          nivel?: string | null
          nombre?: string
          objetivo?: string | null
          plantilla_origen_id?: string | null
          prompt_usado?: string | null
          tokens_usados?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rutinas_asignada_por_fkey"
            columns: ["asignada_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rutinas_id_perfil_fkey"
            columns: ["id_perfil"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rutinas_plantilla_origen_id_fkey"
            columns: ["plantilla_origen_id"]
            isOneToOne: false
            referencedRelation: "rutinas"
            referencedColumns: ["id"]
          },
        ]
      }
      suscripciones: {
        Row: {
          actualizado_en: string
          creado_en: string
          estado: Database["public"]["Enums"]["estado_suscripcion"]
          fecha_fin: string | null
          fecha_inicio: string
          fecha_proxima_recarga: string
          id: string
          id_externo: string | null
          id_perfil: string
          id_plan: number
          metadata: Json | null
          periodo: Database["public"]["Enums"]["periodo_plan"]
          proveedor: string
        }
        Insert: {
          actualizado_en?: string
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_suscripcion"]
          fecha_fin?: string | null
          fecha_inicio?: string
          fecha_proxima_recarga: string
          id?: string
          id_externo?: string | null
          id_perfil: string
          id_plan: number
          metadata?: Json | null
          periodo?: Database["public"]["Enums"]["periodo_plan"]
          proveedor?: string
        }
        Update: {
          actualizado_en?: string
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_suscripcion"]
          fecha_fin?: string | null
          fecha_inicio?: string
          fecha_proxima_recarga?: string
          id?: string
          id_externo?: string | null
          id_perfil?: string
          id_plan?: number
          metadata?: Json | null
          periodo?: Database["public"]["Enums"]["periodo_plan"]
          proveedor?: string
        }
        Relationships: [
          {
            foreignKeyName: "suscripciones_id_perfil_fkey"
            columns: ["id_perfil"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suscripciones_id_plan_fkey"
            columns: ["id_plan"]
            isOneToOne: false
            referencedRelation: "planes"
            referencedColumns: ["id"]
          },
        ]
      }
      tools: {
        Row: {
          created_at: string
          id: number
        }
        Insert: {
          created_at?: string
          id?: number
        }
        Update: {
          created_at?: string
          id?: number
        }
        Relationships: []
      }
      webhooks_procesados: {
        Row: {
          evento_id: string
          id: string
          procesado_en: string
          proveedor: string
          tipo_evento: string
        }
        Insert: {
          evento_id: string
          id?: string
          procesado_en?: string
          proveedor: string
          tipo_evento: string
        }
        Update: {
          evento_id?: string
          id?: string
          procesado_en?: string
          proveedor?: string
          tipo_evento?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      es_admin: { Args: never; Returns: boolean }
      es_entrenador_de: { Args: { _estudiante: string }; Returns: boolean }
      generar_codigo_aleatorio: { Args: { longitud: number }; Returns: string }
      increment_visit: {
        Args: { recipe_lang: string; recipe_slug: string }
        Returns: undefined
      }
      reiniciar_creditos_del_dia: { Args: never; Returns: undefined }
      verificar_y_descontar_creditos: {
        Args: { p_creditos_necesarios: number; p_usuario_id: string }
        Returns: Json
      }
    }
    Enums: {
      estado_suscripcion:
        | "activa"
        | "cancelada"
        | "vencida"
        | "periodo_prueba"
        | "pausada"
      objetivo_fitness:
        | "perder_grasa"
        | "ganar_musculo"
        | "mantener"
        | "recomposicion"
        | "perder_peso"
        | "resistencia"
        | "flexibilidad"
      periodo_plan: "mensual" | "anual"
      rol_usuario: "usuario" | "entrenador" | "admin"
      tipo_archivo_chat: "imagen" | "video"
      tipo_generacion_ia:
        | "rutina"
        | "cambio_ejercicio"
        | "dieta"
        | "ajuste_dieta"
        | "ejercicio"
        | "comida"
      tipo_plan:
        | "gratis"
        | "normal"
        | "pro"
        | "premium"
        | "entrenador"
        | "entrenador_basico"
        | "entrenador_pro"
        | "entrenador_premium"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  storage: {
    Tables: {
      buckets: {
        Row: {
          allowed_mime_types: string[] | null
          avif_autodetection: boolean | null
          created_at: string | null
          file_size_limit: number | null
          id: string
          name: string
          owner: string | null
          owner_id: string | null
          public: boolean | null
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string | null
        }
        Insert: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id: string
          name: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string | null
        }
        Update: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id?: string
          name?: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string | null
        }
        Relationships: []
      }
      buckets_analytics: {
        Row: {
          created_at: string
          deleted_at: string | null
          format: string
          id: string
          name: string
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          format?: string
          id?: string
          name: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          format?: string
          id?: string
          name?: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Relationships: []
      }
      buckets_vectors: {
        Row: {
          created_at: string
          id: string
          type: Database["storage"]["Enums"]["buckettype"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          id: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          type?: Database["storage"]["Enums"]["buckettype"]
          updated_at?: string
        }
        Relationships: []
      }
      migrations: {
        Row: {
          executed_at: string | null
          hash: string
          id: number
          name: string
        }
        Insert: {
          executed_at?: string | null
          hash: string
          id: number
          name: string
        }
        Update: {
          executed_at?: string | null
          hash?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      objects: {
        Row: {
          bucket_id: string | null
          created_at: string | null
          id: string
          last_accessed_at: string | null
          metadata: Json | null
          name: string | null
          owner: string | null
          owner_id: string | null
          path_tokens: string[] | null
          updated_at: string | null
          user_metadata: Json | null
          version: string | null
        }
        Insert: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Update: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "objects_bucketId_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads: {
        Row: {
          bucket_id: string
          created_at: string
          id: string
          in_progress_size: number
          key: string
          metadata: Json | null
          owner_id: string | null
          upload_signature: string
          user_metadata: Json | null
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          id: string
          in_progress_size?: number
          key: string
          metadata?: Json | null
          owner_id?: string | null
          upload_signature: string
          user_metadata?: Json | null
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          id?: string
          in_progress_size?: number
          key?: string
          metadata?: Json | null
          owner_id?: string | null
          upload_signature?: string
          user_metadata?: Json | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads_parts: {
        Row: {
          bucket_id: string
          created_at: string
          etag: string
          id: string
          key: string
          owner_id: string | null
          part_number: number
          size: number
          upload_id: string
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          etag: string
          id?: string
          key: string
          owner_id?: string | null
          part_number: number
          size?: number
          upload_id: string
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          etag?: string
          id?: string
          key?: string
          owner_id?: string | null
          part_number?: number
          size?: number
          upload_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_parts_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "s3_multipart_uploads_parts_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "s3_multipart_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      vector_indexes: {
        Row: {
          bucket_id: string
          created_at: string
          data_type: string
          dimension: number
          distance_metric: string
          id: string
          metadata_configuration: Json | null
          name: string
          updated_at: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          data_type: string
          dimension: number
          distance_metric: string
          id?: string
          metadata_configuration?: Json | null
          name: string
          updated_at?: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          data_type?: string
          dimension?: number
          distance_metric?: string
          id?: string
          metadata_configuration?: Json | null
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vector_indexes_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets_vectors"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      allow_any_operation: {
        Args: { expected_operations: string[] }
        Returns: boolean
      }
      allow_only_operation: {
        Args: { expected_operation: string }
        Returns: boolean
      }
      can_insert_object: {
        Args: { bucketid: string; metadata: Json; name: string; owner: string }
        Returns: undefined
      }
      extension: { Args: { name: string }; Returns: string }
      filename: { Args: { name: string }; Returns: string }
      foldername: { Args: { name: string }; Returns: string[] }
      get_common_prefix: {
        Args: { p_delimiter: string; p_key: string; p_prefix: string }
        Returns: string
      }
      get_size_by_bucket: {
        Args: never
        Returns: {
          bucket_id: string
          size: number
        }[]
      }
      list_multipart_uploads_with_delimiter: {
        Args: {
          bucket_id: string
          delimiter_param: string
          max_keys?: number
          next_key_token?: string
          next_upload_token?: string
          prefix_param: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
        }[]
      }
      list_objects_with_delimiter: {
        Args: {
          _bucket_id: string
          delimiter_param: string
          max_keys?: number
          next_token?: string
          prefix_param: string
          sort_order?: string
          start_after?: string
        }
        Returns: {
          created_at: string
          id: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      operation: { Args: never; Returns: string }
      search: {
        Args: {
          bucketname: string
          levels?: number
          limits?: number
          offsets?: number
          prefix: string
          search?: string
          sortcolumn?: string
          sortorder?: string
        }
        Returns: {
          created_at: string
          id: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      search_by_timestamp: {
        Args: {
          p_bucket_id: string
          p_level: number
          p_limit: number
          p_prefix: string
          p_sort_column: string
          p_sort_column_after: string
          p_sort_order: string
          p_start_after: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
      search_v2: {
        Args: {
          bucket_name: string
          levels?: number
          limits?: number
          prefix: string
          sort_column?: string
          sort_column_after?: string
          sort_order?: string
          start_after?: string
        }
        Returns: {
          created_at: string
          id: string
          key: string
          last_accessed_at: string
          metadata: Json
          name: string
          updated_at: string
        }[]
      }
    }
    Enums: {
      buckettype: "STANDARD" | "ANALYTICS" | "VECTOR"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      estado_suscripcion: [
        "activa",
        "cancelada",
        "vencida",
        "periodo_prueba",
        "pausada",
      ],
      objetivo_fitness: [
        "perder_grasa",
        "ganar_musculo",
        "mantener",
        "recomposicion",
        "perder_peso",
        "resistencia",
        "flexibilidad",
      ],
      periodo_plan: ["mensual", "anual"],
      rol_usuario: ["usuario", "entrenador", "admin"],
      tipo_archivo_chat: ["imagen", "video"],
      tipo_generacion_ia: [
        "rutina",
        "cambio_ejercicio",
        "dieta",
        "ajuste_dieta",
        "ejercicio",
        "comida",
      ],
      tipo_plan: [
        "gratis",
        "normal",
        "pro",
        "premium",
        "entrenador",
        "entrenador_basico",
        "entrenador_pro",
        "entrenador_premium",
      ],
    },
  },
  storage: {
    Enums: {
      buckettype: ["STANDARD", "ANALYTICS", "VECTOR"],
    },
  },
} as const
