using Application.Collections.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Collections;
using LanguageExt;
using MediatR;

namespace Application.Collections.Commands;

public record DeleteCollectionCommand : IRequest<Either<CollectionException, Collection>>
{
    public required CollectionId CollectionId { get; init; }
}

public class DeleteCollectionCommandHandler(ICollectionRepository collectionRepository)
    : IRequestHandler<DeleteCollectionCommand, Either<CollectionException, Collection>>
{
    public async Task<Either<CollectionException, Collection>> Handle(
        DeleteCollectionCommand request,
        CancellationToken cancellationToken)
    {
        var collectionOption = await collectionRepository.GetById(request.CollectionId, cancellationToken);

        return await collectionOption.MatchAsync(
            collection => DeleteEntity(collection, cancellationToken),
            () => new CollectionNotFoundException(request.CollectionId));
    }

    private async Task<Either<CollectionException, Collection>> DeleteEntity(
        Collection collection,
        CancellationToken cancellationToken)
    {
        try
        {
            return await collectionRepository.Delete(collection, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CollectionUnhandledException(collection.Id, ex);
        }
    }
}
