package vn.nhom15.preorder.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.zaxxer.hikari.HikariDataSource;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import vn.nhom15.preorder.support.TestDatabase;

/** PB-23: đổi mật khẩu của chính mình, chạy qua ứng dụng thật và PostgreSQL thật với dữ liệu mẫu. */
@SpringBootTest
@AutoConfigureMockMvc
class ChangePasswordFlowTest {

    private static final HikariDataSource DATA_SOURCE = TestDatabase.create(true);
    private static final String SEED_PASSWORD = "Demo@2026";
    private static final String NEW_PASSWORD = "MatKhauMoi@2027";

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", DATA_SOURCE::getJdbcUrl);
        registry.add("spring.datasource.username", DATA_SOURCE::getUsername);
        registry.add("spring.datasource.password", DATA_SOURCE::getPassword);
    }

    @Autowired
    private MockMvc mockMvc;

    private MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request) throws Exception {
        String token = mockMvc.perform(get("/api/auth/me"))
                .andReturn()
                .getResponse()
                .getCookie("XSRF-TOKEN")
                .getValue();
        return request.cookie(new Cookie("XSRF-TOKEN", token)).header("X-XSRF-TOKEN", token);
    }

    private MvcResult login(String loginId, String password) throws Exception {
        return mockMvc.perform(withCsrf(post("/api/auth/login"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"loginId\":\"" + loginId + "\",\"password\":\"" + password + "\"}"))
                .andReturn();
    }

    private MockHttpSession sessionOf(String loginId, String password) throws Exception {
        return (MockHttpSession) login(loginId, password).getRequest().getSession(false);
    }

    private org.springframework.test.web.servlet.ResultActions change(
            MockHttpSession session, String current, String next) throws Exception {
        return mockMvc.perform(withCsrf(post("/api/auth/password"))
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"currentPassword\":\"" + current + "\",\"newPassword\":\"" + next + "\"}"));
    }

    @Test
    void changingPasswordKeepsSessionAndSwitchesWhichPasswordLogsIn() throws Exception {
        MockHttpSession session = sessionOf("0901234567", SEED_PASSWORD);

        change(session, SEED_PASSWORD, NEW_PASSWORD).andExpect(status().isNoContent());

        mockMvc.perform(get("/api/auth/me").session(session)).andExpect(status().isOk());
        assertThat(login("0901234567", SEED_PASSWORD).getResponse().getStatus())
                .isEqualTo(401);
        assertThat(login("0901234567", NEW_PASSWORD).getResponse().getStatus())
                .isEqualTo(200);
    }

    @Test
    void wrongCurrentPasswordIsRejectedAsFieldErrorNotAsExpiredSession() throws Exception {
        MockHttpSession session = sessionOf("bep1@example.com", SEED_PASSWORD);

        change(session, "sai-mat-khau", NEW_PASSWORD)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors[0].field").value("currentPassword"));
        assertThat(login("bep1@example.com", SEED_PASSWORD).getResponse().getStatus())
                .isEqualTo(200);
    }

    @Test
    void newPasswordMustDifferAndMeetLengthLimits() throws Exception {
        MockHttpSession session = sessionOf("quay1@example.com", SEED_PASSWORD);

        change(session, SEED_PASSWORD, SEED_PASSWORD)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0].field").value("newPassword"));
        change(session, SEED_PASSWORD, "ngan").andExpect(status().isBadRequest());
        change(session, SEED_PASSWORD, "a".repeat(73)).andExpect(status().isBadRequest());
    }

    @Test
    void anonymousCannotChangePasswordAndCsrfIsRequired() throws Exception {
        mockMvc.perform(withCsrf(post("/api/auth/password"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"x\",\"newPassword\":\"yyyyyyyy\"}"))
                .andExpect(status().isUnauthorized());

        MockHttpSession session = sessionOf("khach1@example.com", SEED_PASSWORD);
        mockMvc.perform(post("/api/auth/password")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"" + SEED_PASSWORD + "\",\"newPassword\":\"" + NEW_PASSWORD
                                + "\"}"))
                .andExpect(status().isForbidden());
    }
}
