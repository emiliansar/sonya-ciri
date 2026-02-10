import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from 'passport-jwt';
import jwtConfig from "../configs/jwt.config";
import { ConfigService, ConfigType } from "@nestjs/config";
import { AuthJwtPayload } from "../types/auth-jwtPayloads";
import refreshJwtConfig from "../configs/refresh-jwt.config";

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(Strategy, 'refresh-jwt') {
    constructor(
        private configService: ConfigService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: configService.get<string>('REFRESH_JWT_SECRET'),
            ignoreExpiration: false,
        });
    }

    validate(payload: any) {
        if (!payload.sub) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        return {
            id: payload.sub,
            unique_name: payload.unique_name,
        };
    }
}

// @Injectable()
// export class RefreshJwtStrategy extends PassportStrategy(Strategy, 'refresh-jwt') {
//     constructor(
//         @Inject(refreshJwtConfig.KEY)
//         private refreshJwtConfiguration: ConfigType<typeof refreshJwtConfig>
//     ) {
//         super({
//             jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//             secretOrKey: refreshJwtConfiguration.secret,
//             ignoreExpiration: false,
//         });
//     }

//     validate (payload: AuthJwtPayload) {
//         return {
//             id: payload.sub,
//             unique_name: payload.unique_name
//         }
//     }
// }