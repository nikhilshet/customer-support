import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { toIntId } from "../../common/utils/int-id";
import { BadRequestException, Injectable } from "@nestjs/common";
@Injectable()
export class AgentStratergy extends PassportStrategy(Strategy , 'agent-jwt'){
    constructor(configService: ConfigService){
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (req) => {
                    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req)
                    console.log('agent extractor → token found:', !!token);
                    console.log('authorization header:', req.headers['authorization'] ? 'present' : 'missing');
                    return (
                        ExtractJwt.fromAuthHeaderAsBearerToken()(req)
                        
                    )
                }
            ]),
            ignoreExpiration: false,
            secretOrKey: configService.get('PYTHON_JWT_SECRET')!,
            passReqToCallback: true,
        })
    }
   
    async validate(req , payload :{sub:string}) {
        console.log("in agent strategy " , payload.sub)
        const userId = toIntId(payload.sub)
        if(userId === undefined){
            throw new BadRequestException('Invalid Token sub')
        }
        return {userId}
    }
}