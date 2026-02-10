import { Inject, Injectable } from "@nestjs/common";
import { ConfigService, ConfigType } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from 'passport-jwt';
import jwtConfig from "../configs/jwt.config";
import { AuthJwtPayload } from "../types/auth-jwtPayloads";

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy) {
//     constructor(
//         @Inject(jwtConfig.KEY)
//         private jwtConfiguration: ConfigType<typeof jwtConfig>
//     ) {
//         super({
//             jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//             secretOrKey: jwtConfiguration.secret,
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

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private configService: ConfigService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: configService.get<string>('JWT_SECRET'),
            ignoreExpiration: false,
        });
    }

    validate(payload: any) {
        return {
            id: payload.sub,
            unique_name: payload.unique_name
        };
    }
}