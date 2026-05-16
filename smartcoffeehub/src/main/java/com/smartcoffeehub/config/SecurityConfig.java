package com.smartcoffeehub.config;

import com.smartcoffeehub.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                    JwtAuthenticationFilter jwtFilter) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth

                // ── Public endpoints (no token needed) ──────────────────────────
                .requestMatchers(
                    "/api/users/register",
                    "/api/users/login",
                    "/api/tables/all",
                    "/api/menu/**",
                    "/payments/callback",   // Razorpay webhook — must be public
                    "/ws/**",               // WebSocket handshake
                    "/notifications/**"
                ).permitAll()

                // ── Customer ────────────────────────────────────────────────────
                .requestMatchers(
                    "/customers/**",
                    "/bookings/**",
                    "/orders/**",
                    "/payments/create-order",   // FIX: was falling through to anyRequest()
                    "/payments/my"              // FIX: new endpoint for customer payment history
                ).hasRole("CUSTOMER")

                // ── Chef ────────────────────────────────────────────────────────
                .requestMatchers("/staff/chef/**").hasRole("CHEF")

                // ── Waiter ───────────────────────────────────────────────────────
                .requestMatchers("/staff/waiter/**").hasRole("WAITER")

                // ── Staff (own profile save) ─────────────────────────────────────
                // FIX: was hasAnyRole("CHEF","WAITER") but any chef could register
                //       another chef. Now both roles can save ONLY their own profile
                //       (enforced in StaffController + StaffService).
                .requestMatchers("/staff/save").hasAnyRole("CHEF", "WAITER")

                // ── Admin ────────────────────────────────────────────────────────
                .requestMatchers(
                    "/admin/**",
                    "/payments/refund/**",
                    "/admin/payments"
                ).hasRole("ADMIN")

                // ── Admin: generate access token for staff ───────────────────────
                .requestMatchers("/api/users/generateAccessToken").hasRole("ADMIN")

                // ── Everything else requires authentication ──────────────────────
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }
}