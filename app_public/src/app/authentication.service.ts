import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../environments/environment';

// DTO/Interface 정의
export class AuthResponse {
  token: string = '';
}

export class TokenPayload {
  email: string = '';
  name?: string; 
  password: string = '';
}

export class User {
  _id: string = '';
  email: string = '';
  name: string = '';
}

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  // API 호출 경로 설정 (Angular 환경 변수 사용)
  private apiBaseUrl = environment.apiBaseUrl;
  private tokenKey: string = 'loc8r-token';

  constructor(private http: HttpClient) { }

  // 1. 토큰 저장 (Local Storage)
  private saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  // 2. 토큰 가져오기
  public getToken(): string {
    return localStorage.getItem(this.tokenKey) || '';
  }

  // 3. 로그아웃 (토큰 삭제)
  public logout(): void {
    localStorage.removeItem(this.tokenKey);
  }

  // 4. 회원가입 메소드 (오류 해결 핵심)
  public register(user: TokenPayload): Promise<any> {
    return this.makeAuthApiCall('post', 'register', user);
  }

  // 5. 로그인 메소드
  public login(user: TokenPayload): Promise<any> {
    return this.makeAuthApiCall('post', 'login', user);
  }
  
  // 6. 인증 API 호출을 처리하는 헬퍼 메소드
  private makeAuthApiCall(method: string, endpoint: string, data?: TokenPayload): Promise<any> {
    const url = `${this.apiBaseUrl}/${endpoint}`;
    
    // HTTP POST 요청 설정
    const request = this.http.post<AuthResponse>(url, data);
    
    return new Promise((resolve, reject) => {
        // Promise 기반으로 비동기 요청 처리
        request.toPromise().then(
            (response: AuthResponse | undefined) => {
                if (response && response.token) {
                    this.saveToken(response.token);
                    resolve(response);
                } else {
                    reject('Token not found in response');
                }
            },
            (errorResponse) => {
                // 백엔드에서 받은 에러 메시지 추출
                const message = (errorResponse.error && errorResponse.error.message) ?
                                 errorResponse.error.message : 'Something went wrong';
                reject(message);
            }
        ).catch(error => {
            reject('Network error or promise rejection');
        });
    });
  }

  // 7. 로그인 상태 확인 (간소화 버전)
  public isLoggedIn(): boolean {
    const token: string = this.getToken();
    if (token) {
      // 실제 JWT 만료 시간 확인 로직 (디코딩 라이브러리 없이 구현하기 위해 간소화함)
      try {
        const payloadBase64 = token.split('.')[1];
        const payloadJson = atob(payloadBase64);
        const { exp } = JSON.parse(payloadJson);
        const now = (Date.now() / 1000);
        return exp > now;
      } catch (e) {
        return false;
      }
    } else {
      return false;
    }
  }

  // 8. 현재 사용자 정보 가져오기 (토큰 디코딩)
  public getCurrentUser(): User | undefined {
    if (this.isLoggedIn()) {
      const token: string = this.getToken();
      try {
        const payloadBase64 = token.split('.')[1];
        const payloadJson = atob(payloadBase64);
        const { email, name } = JSON.parse(payloadJson);
        return { email, name, _id: '' } as User;
      } catch (e) {
        return undefined;
      }
    }
    return undefined;
  }
}